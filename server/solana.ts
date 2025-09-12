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
  TOKEN_2022_PROGRAM_ID,
  ExtensionType,
  createInitializeTransferFeeConfigInstruction,
  getMintLen,
  createTransferCheckedWithFeeInstruction,
  getTransferFeeAmount,
  withdrawWithheldTokensFromMint,
  withdrawWithheldTokensFromAccounts,
} from '@solana/spl-token';
import bs58 from 'bs58';
import type { TokenHolding, WalletHoldings } from '../shared/schema';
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

// Configuration - using mainnet for REAL token deployment
const SOLANA_NETWORK = 'mainnet-beta';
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

// Generate new mainnet wallet keypair 
export function generateNewWallet(): { publicKey: string; privateKey: string; keypair: Keypair } {
  const keypair = Keypair.generate();
  return {
    publicKey: keypair.publicKey.toString(),
    privateKey: bs58.encode(keypair.secretKey),
    keypair
  };
}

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

// Initialize wallet from provided private key string
export function getWalletFromPrivateKey(privateKeyString: string): Keypair {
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
      throw new Error('Invalid private key format. Must be base58 string or JSON array.');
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
  feeCollectorAddress?: string;
  transferFeeRate?: string;
  walletAddress?: string;
  requiredSol?: number;
  currentBalance?: number;
  metadataSkipped?: boolean;
  feeCollectorDeferred?: boolean;
  budgetOptimized?: boolean;
  error?: string;
}

export interface WalletInfo {
  publicKey: string;
  privateKey: string;
  balance: number;
  network: string;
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

// Deploy SOLX token with transfer fees and transfer to specified address
export async function deployAndTransferSOLX(
  targetUsdAmount: number,
  solPrice: number,
  recipientAddress: string = "C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq",
  feeRecipientAddress: string = "C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq",
  walletPrivateKey?: string
): Promise<DeploymentResult> {
  try {
    console.log('🚀 Starting SOLX token deployment and transfer...');
    console.log('Target USD Amount:', targetUsdAmount);
    console.log('Current SOL Price:', solPrice);
    console.log('Recipient Address:', recipientAddress);
    
    // Get wallet keypair (use stored secret, fallback to provided key or environment)
    const payer = process.env.SOLANA_PRIVATE_KEY ? 
      getWalletFromPrivateKey(process.env.SOLANA_PRIVATE_KEY) : 
      walletPrivateKey ? getWalletFromPrivateKey(walletPrivateKey) : getWalletKeypair();
    console.log('Deployer Wallet:', payer.publicKey.toString());
    
    // Check wallet balance
    const balance = await getWalletBalance(payer.publicKey);
    console.log('Wallet balance:', balance, 'SOL');
    
    // Calculate dynamic fee requirements based on what we'll actually do
    const mintSpace = getMintLen([ExtensionType.TransferFeeConfig]);
    const mintRent = await connection.getMinimumBalanceForRentExemption(mintSpace);
    const ataRent = await connection.getMinimumBalanceForRentExemption(165); // Token account size
    const txFeeBuffer = 0.001; // Small buffer for transaction fees
    const coreRequirement = (mintRent + ataRent) / LAMPORTS_PER_SOL + txFeeBuffer;
    
    console.log('💰 Budget Analysis:');
    console.log('  Available SOL:', balance);
    console.log('  Core requirement (mint + ATA + fees):', coreRequirement);
    
    if (balance < coreRequirement) {
      console.error('❌ Insufficient SOL for basic token creation');
      console.error('📋 Required: ~' + coreRequirement + ' SOL, Available: ' + balance + ' SOL');
      
      return {
        success: false,
        error: `Insufficient SOL for basic token creation. Required: ~${coreRequirement} SOL, Available: ${balance} SOL.`,
        walletAddress: payer.publicKey.toString(),
        requiredSol: coreRequirement,
        currentBalance: balance
      };
    }
    
    // Determine what we can afford with available budget
    const metadataRentEstimate = 0.015; // Approximate metadata creation cost
    const canAffordMetadata = balance >= (coreRequirement + metadataRentEstimate);
    const canAffordFeeCollector = balance >= (coreRequirement + ataRent / LAMPORTS_PER_SOL);
    
    console.log('  Can afford metadata:', canAffordMetadata);
    console.log('  Can afford fee collector ATA:', canAffordFeeCollector);
    
    console.log('✅ Sufficient SOL balance for deployment');

    // Create mint account for SOLX token with transfer fees (using Token-2022 program)
    console.log('📝 Creating SOLX token mint with transfer fees...');
    const mintKeypair = Keypair.generate();
    const feeRecipient = new PublicKey(feeRecipientAddress);
    
    // Configure transfer fee: 7.5% fee rate (750 basis points out of 10,000) - MAINTAINED
    const transferFeeConfigAuthority = payer.publicKey;
    const withdrawWithheldAuthority = payer.publicKey;
    const feeBasisPoints = 750; // 7.5% - USER TRANSFER FEE MAINTAINED
    const maxFee = BigInt(5000000000); // Maximum fee of 5 tokens (in lamports with 9 decimals)
    
    // Use previously calculated mint space and rent
    
    // Build the mint creation transaction with transfer fee extension
    const mintTransaction = new Transaction();
    
    // Create account instruction with proper space for extensions
    mintTransaction.add(
      SystemProgram.createAccount({
        fromPubkey: payer.publicKey,
        newAccountPubkey: mintKeypair.publicKey,
        lamports: mintRent,
        space: mintSpace,
        programId: TOKEN_2022_PROGRAM_ID, // Use Token-2022 for transfer fees
      })
    );
    
    // Initialize transfer fee config extension
    mintTransaction.add(
      createInitializeTransferFeeConfigInstruction(
        mintKeypair.publicKey, // mint
        transferFeeConfigAuthority, // transfer fee config authority
        withdrawWithheldAuthority, // withdraw withheld authority  
        feeBasisPoints, // fee basis points
        maxFee, // maximum fee
        TOKEN_2022_PROGRAM_ID
      )
    );
    
    // Initialize mint instruction
    mintTransaction.add(
      createInitializeMintInstruction(
        mintKeypair.publicKey, // mint
        9, // decimals
        payer.publicKey, // mint authority
        payer.publicKey, // freeze authority
        TOKEN_2022_PROGRAM_ID
      )
    );
    
    // Send and confirm the mint creation transaction with optimized fees
    const mintSignature = await sendAndConfirmTransaction(
      connection,
      mintTransaction,
      [payer, mintKeypair],
      {
        commitment: 'confirmed', // Faster confirmation
        preflightCommitment: 'confirmed'
      }
    );
    
    const mint = mintKeypair.publicKey;
    console.log('✅ SOLX token mint created:', mint.toString());
    console.log('✅ Mint transaction signature:', mintSignature);
    
    // Create metadata only if budget allows
    let metadataSignature: string | undefined;
    let metadataSkipped = false;
    
    if (canAffordMetadata) {
      console.log('💰 Creating on-chain metadata (budget allows)...');
      try {
        const tokenMetadata = await fetchTokenMetadata();
        metadataSignature = await createTokenMetadata(mint, payer, tokenMetadata);
        console.log('✅ Metadata created:', metadataSignature);
      } catch (error) {
        console.log('⚠️ Metadata creation failed, continuing without it:', error);
        metadataSkipped = true;
      }
    } else {
      console.log('💰 Skipping metadata creation to stay within budget');
      metadataSkipped = true;
    }
    
    // Calculate tokens to mint based on USD amount and SOL price
    // Using 1 SOL = 1000 SOLX ratio for this wrapped token
    const tokensToMint = Math.floor((targetUsdAmount / solPrice) * 1000 * Math.pow(10, 9)); // 9 decimals
    
    console.log('💰 Tokens to mint:', tokensToMint / Math.pow(10, 9), 'SOLX');
    
    // Convert recipient address to PublicKey
    const recipient = new PublicKey(recipientAddress);
    
    // Get or create associated token account for recipient (Token-2022)
    console.log('🔗 Creating recipient token account...');
    const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payer,
      mint,
      recipient,
      false, // allowOwnerOffCurve
      undefined, // commitment
      undefined, // confirmOptions
      TOKEN_2022_PROGRAM_ID // use Token-2022 program
    );

    console.log('✅ Recipient token account:', recipientTokenAccount.address.toString());
    
    // Mint tokens directly to recipient's account (Token-2022)
    console.log('🪙 Minting tokens to recipient...');
    const transferSignature = await mintTo(
      connection,
      payer,
      mint,
      recipientTokenAccount.address,
      payer,
      tokensToMint,
      undefined, // multiSigners
      undefined, // confirmOptions
      TOKEN_2022_PROGRAM_ID // use Token-2022 program
    );
    
    console.log('✅ Transfer completed:', transferSignature);
    
    // Create fee collection account only if budget allows
    let feeCollectorTokenAccount: any;
    let feeCollectorDeferred = false;
    
    if (canAffordFeeCollector) {
      console.log('💰 Setting up fee collection system...');
      try {
        feeCollectorTokenAccount = await getOrCreateAssociatedTokenAccount(
          connection,
          payer,
          mint,
          feeRecipient,
          false, // allowOwnerOffCurve
          undefined, // commitment
          undefined, // confirmOptions
          TOKEN_2022_PROGRAM_ID // use Token-2022 program
        );
        console.log('✅ Fee collection account created:', feeCollectorTokenAccount.address.toString());
      } catch (error) {
        console.log('⚠️ Fee collector ATA creation failed, deferring for later:', error);
        feeCollectorDeferred = true;
      }
    } else {
      console.log('💰 Deferring fee collection setup to stay within budget');
      feeCollectorDeferred = true;
    }
    
    const result = {
      success: true,
      mintAddress: mint.toString(),
      deploymentHash: mintSignature,
      metadataHash: metadataSignature,
      transferHash: transferSignature,
      tokensDeployed: tokensToMint / Math.pow(10, 9),
      usdValue: targetUsdAmount,
      feeCollectorAddress: feeCollectorTokenAccount?.address?.toString(),
      transferFeeRate: "7.5%",
      metadataSkipped,
      feeCollectorDeferred,
      budgetOptimized: true
    };
    
    if (metadataSkipped || feeCollectorDeferred) {
      console.log('🎉 TOKEN DEPLOYMENT SUCCESSFUL (Budget Optimized)');
      console.log('📋 Summary:');
      console.log('  ✅ Token minted:', tokensToMint / Math.pow(10, 9), 'SOLX');
      console.log('  ✅ Sent to recipient:', recipientAddress);
      console.log('  ✅ Transfer fees active:', '7.5%');
      if (metadataSkipped) console.log('  ⏳ Metadata creation deferred (can be added later)');
      if (feeCollectorDeferred) console.log('  ⏳ Fee collector setup deferred (fees still work)');
    }
    
    return result;
    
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