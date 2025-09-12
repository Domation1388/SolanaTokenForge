import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction,
  LAMPORTS_PER_SOL,
  clusterApiUrl
} from '@solana/web3.js';
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  TOKEN_PROGRAM_ID,
  createTransferInstruction,
} from '@solana/spl-token';
import bs58 from 'bs58';

// Configuration - using devnet for development
const SOLANA_NETWORK = 'devnet';
const connection = new Connection(clusterApiUrl(SOLANA_NETWORK), 'confirmed');

// Token metadata from GitHub gist
export const TOKEN_METADATA = {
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
    
    if (balance < 0.1) {
      throw new Error(`Insufficient SOL balance: ${balance}. Need at least 0.1 SOL for deployment.`);
    }

    // Create mint account for SOLX token
    console.log('📝 Creating SOLX token mint...');
    const mintKeypair = Keypair.generate();
    
    const mint = await createMint(
      connection,
      payer,
      payer.publicKey, // mint authority
      payer.publicKey, // freeze authority  
      9, // decimals (9 is standard for SPL tokens)
      mintKeypair
    );

    console.log('✅ SOLX token mint created:', mint.toString());
    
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
      deploymentHash: mint.toString(), // Use mint address as deployment hash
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