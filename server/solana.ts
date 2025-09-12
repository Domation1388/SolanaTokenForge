import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction,
  LAMPORTS_PER_SOL,
  clusterApiUrl,
  SystemProgram,
} from '@solana/web3.js';
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  TOKEN_PROGRAM_ID,
  createTransferInstruction,
  createInitializeMintInstruction,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
} from '@solana/spl-token';
import bs58 from 'bs58';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
// Note: walletAdapterIdentity import removed as it's not available in this package version
import {
  createMetadataAccountV3,
  CreateMetadataAccountV3InstructionAccounts,
  CreateMetadataAccountV3InstructionArgs,
  DataV2,
} from '@metaplex-foundation/mpl-token-metadata';
import { 
  createSignerFromKeypair, 
  signerIdentity, 
  generateSigner,
  publicKey as umiPublicKey,
} from '@metaplex-foundation/umi';

// Configuration - using devnet for development
const SOLANA_NETWORK = 'devnet';
const connection = new Connection(clusterApiUrl(SOLANA_NETWORK), 'confirmed');

// GitHub gist URL for SOLX metadata
const METADATA_GIST_URL = 'https://gist.githubusercontent.com/user/abc123/raw/metadata.json';

// Fallback token metadata in case gist is unavailable
const FALLBACK_TOKEN_METADATA = {
  name: "Wrapped Solana",
  symbol: "SOLX", 
  description: "A wrapped Solana-style token with built-in transfer fees.",
  image: "https://cryptologos.cc/logos/solana-sol-logo.png",
  external_url: "https://solana.com",
  attributes: [
    { trait_type: "Category", value: "Utility Token" },
    { trait_type: "Network", value: "Solana" }
  ]
};

// Fetch metadata from GitHub gist or use fallback
async function fetchTokenMetadata() {
  try {
    console.log('📄 Fetching token metadata from GitHub gist...');
    const response = await fetch(METADATA_GIST_URL);
    if (!response.ok) {
      throw new Error(`Gist fetch failed: ${response.status}`);
    }
    const gistMetadata = await response.json();
    console.log('✅ Metadata fetched from gist:', gistMetadata);
    return gistMetadata;
  } catch (error) {
    console.warn('⚠️  Failed to fetch from gist, using fallback metadata:', error);
    return FALLBACK_TOKEN_METADATA;
  }
}

// Create on-chain metadata using Metaplex Token Metadata program
async function createTokenMetadata(
  mintAddress: PublicKey,
  payer: Keypair,
  metadata: typeof FALLBACK_TOKEN_METADATA
): Promise<string> {
  try {
    console.log('🏗️  Creating on-chain metadata...');
    
    // Initialize UMI with our connection and payer
    const umi = createUmi(clusterApiUrl(SOLANA_NETWORK));
    const payerUmi = createSignerFromKeypair(umi, {
      publicKey: umiPublicKey(payer.publicKey.toString()),
      secretKey: payer.secretKey,
    });
    umi.use(signerIdentity(payerUmi));
    
    // Create metadata account
    const metadataTransaction = createMetadataAccountV3(umi, {
      mint: umiPublicKey(mintAddress.toString()),
      mintAuthority: payerUmi,
      data: {
        name: metadata.name,
        symbol: metadata.symbol,
        uri: metadata.external_url || '',
        creators: null,
        sellerFeeBasisPoints: 0,
        uses: null,
        collection: null,
      },
      isMutable: true,
      collectionDetails: null,
    });
    
    const signature = await metadataTransaction.sendAndConfirm(umi);
    const metadataSignature = bs58.encode(signature.signature);
    
    console.log('✅ Metadata created on-chain:', metadataSignature);
    return metadataSignature;
    
  } catch (error) {
    console.error('❌ Failed to create metadata:', error);
    throw error;
  }
}

export const TOKEN_METADATA = FALLBACK_TOKEN_METADATA;

// Initialize wallet from private key
function getWalletKeypair(): Keypair {
  const privateKeyString = process.env.SOLANA_PRIVATE_KEY;
  if (!privateKeyString) {
    throw new Error('SOLANA_PRIVATE_KEY environment variable not found');
  }

  try {
    // Try to decode as base58 (standard format)
    const privateKeyBytes = bs58.decode(privateKeyString);
    return Keypair.fromSecretKey(privateKeyBytes);
  } catch (error) {
    try {
      // Try to parse as JSON array (alternative format)
      const privateKeyArray = JSON.parse(privateKeyString);
      return Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
    } catch (parseError) {
      throw new Error('Invalid SOLANA_PRIVATE_KEY format. Must be base58 string or JSON array.');
    }
  }
}

export interface DeploymentResult {
  success: boolean;
  mintAddress?: string;
  deploymentHash?: string;
  metadataHash?: string;
  transferHash?: string;
  tokensDeployed?: number;
  usdValue?: number;
  error?: string;
}

// Get wallet balance
export async function getWalletBalance(publicKey: PublicKey): Promise<number> {
  try {
    const balance = await connection.getBalance(publicKey);
    return balance / LAMPORTS_PER_SOL;
  } catch (error) {
    console.error('Error getting wallet balance:', error);
    throw error;
  }
}

// Deploy SOLX token and transfer $41,500 worth to specified address
export async function deployAndTransferSOLX(
  targetUsdAmount: number,
  solPrice: number,
  recipientAddress: string = "C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq"
): Promise<DeploymentResult> {
  try {
    console.log('🚀 Starting SOLX token deployment and transfer...');
    console.log('Target USD Amount:', targetUsdAmount);
    console.log('Current SOL Price:', solPrice);
    console.log('Recipient Address:', recipientAddress);
    
    // Get wallet keypair
    const payer = getWalletKeypair();
    console.log('Deployer Wallet:', payer.publicKey.toString());
    
    // Check wallet balance
    const balance = await getWalletBalance(payer.publicKey);
    console.log('Wallet balance:', balance, 'SOL');
    
    // FORCE DEPLOY: Skip balance check, let blockchain handle insufficient funds
    console.log(`⚡ FORCE DEPLOY MODE: Attempting deployment with ${balance} SOL (fees will be handled by blockchain)`);
    
    // Optional: Keep minimal check as warning but continue
    if (balance < 0.005) {
      console.warn(`⚠️ Warning: Low SOL balance (${balance}). Deployment may fail due to insufficient fees.`);
    }

    // Create mint account for SOLX token with proper transaction signature capture
    console.log('📝 Creating SOLX token mint...');
    const mintKeypair = Keypair.generate();
    
    // Get minimum lamports required for rent exemption
    const mintRent = await getMinimumBalanceForRentExemptMint(connection);
    
    // Build the mint creation transaction manually to capture signature
    const mintTransaction = new Transaction();
    
    // Create account instruction
    mintTransaction.add(
      SystemProgram.createAccount({
        fromPubkey: payer.publicKey,
        newAccountPubkey: mintKeypair.publicKey,
        lamports: mintRent,
        space: MINT_SIZE,
        programId: TOKEN_PROGRAM_ID,
      })
    );
    
    // Initialize mint instruction
    mintTransaction.add(
      createInitializeMintInstruction(
        mintKeypair.publicKey, // mint
        9, // decimals
        payer.publicKey, // mint authority
        payer.publicKey // freeze authority
      )
    );
    
    // Send and confirm the mint creation transaction
    const mintSignature = await sendAndConfirmTransaction(
      connection,
      mintTransaction,
      [payer, mintKeypair]
    );
    
    const mint = mintKeypair.publicKey;
    console.log('✅ SOLX token mint created:', mint.toString());
    console.log('✅ Mint transaction signature:', mintSignature);
    
    // Fetch metadata and create on-chain metadata
    const tokenMetadata = await fetchTokenMetadata();
    const metadataSignature = await createTokenMetadata(mint, payer, tokenMetadata);
    
    // Calculate tokens to mint based on USD amount and SOL price
    // Using 1 SOL = 1000 SOLX ratio for this wrapped token
    const tokensToMint = Math.floor((targetUsdAmount / solPrice) * 1000 * Math.pow(10, 9)); // 9 decimals
    
    console.log('💰 Tokens to mint:', tokensToMint / Math.pow(10, 9), 'SOLX');
    
    // Convert recipient address to PublicKey
    const recipient = new PublicKey(recipientAddress);
    
    // Get or create associated token account for recipient
    console.log('🔗 Creating recipient token account...');
    const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payer,
      mint,
      recipient
    );

    console.log('✅ Recipient token account:', recipientTokenAccount.address.toString());
    
    // Mint tokens directly to recipient's account
    console.log('🪙 Minting tokens to recipient...');
    const transferSignature = await mintTo(
      connection,
      payer,
      mint,
      recipientTokenAccount.address,
      payer,
      tokensToMint
    );
    
    console.log('✅ Transfer completed:', transferSignature);
    
    return {
      success: true,
      mintAddress: mint.toString(),
      deploymentHash: mintSignature, // FIXED: Use actual mint transaction signature
      metadataHash: metadataSignature, // NEW: Metaplex metadata transaction signature
      transferHash: transferSignature,
      tokensDeployed: tokensToMint / Math.pow(10, 9), // Convert back to human readable
      usdValue: targetUsdAmount
    };
    
  } catch (error) {
    console.error('SOLX deployment failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown deployment error'
    };
  }
}

// Get transaction status
export async function getTransactionStatus(signature: string): Promise<{
  status: 'pending' | 'confirmed' | 'failed';
  confirmations: number;
}> {
  try {
    const status = await connection.getSignatureStatus(signature);
    
    if (!status.value) {
      return { status: 'pending', confirmations: 0 };
    }
    
    if (status.value.err) {
      return { status: 'failed', confirmations: 0 };
    }
    
    return {
      status: 'confirmed',
      confirmations: status.value.confirmations || 0
    };
    
  } catch (error) {
    console.error('Error getting transaction status:', error);
    return { status: 'failed', confirmations: 0 };
  }
}

// Get connection status
export async function getConnectionStatus(): Promise<{ connected: boolean; slot?: number; network: string }> {
  try {
    const slot = await connection.getSlot();
    return { connected: true, slot, network: SOLANA_NETWORK };
  } catch (error) {
    return { connected: false, network: SOLANA_NETWORK };
  }
}

// Export connection for other modules
export { connection };