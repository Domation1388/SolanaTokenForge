import { Connection, PublicKey, Transaction, SystemProgram, Keypair } from '@solana/web3.js';
import { 
  createMint, 
  getOrCreateAssociatedTokenAccount, 
  mintTo,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID
} from '@solana/spl-token';
import { clusterApiUrl } from '@solana/web3.js';


// Initialize connection to Solana mainnet
export const connection = new Connection(
  process.env.REACT_APP_SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);

export interface TokenCreationParams {
  tokenName: string;
  tokenSymbol: string;
  tokenSupply: number;
  transferFeePercent: number;
  metadataUri?: string;
}

export interface TokenCreationResult {
  success: boolean;
  mintAddress?: string;
  signature?: string;
  error?: string;
}

// Create SPL token on Solana mainnet
export async function createTokenOnMainnet(
  params: TokenCreationParams,
  wallet: any // Phantom wallet object
): Promise<TokenCreationResult> {
  try {
    if (!wallet.connected || !wallet.publicKey) {
      throw new Error('Wallet not connected');
    }

    const { tokenSymbol, tokenSupply } = params;
    const userPublicKey = new PublicKey(wallet.publicKey.toString());

    // Check SOL balance
    const balance = await connection.getBalance(userPublicKey);
    const solBalance = balance / 1e9; // Convert lamports to SOL

    if (solBalance < 0.01) {
      throw new Error(`Insufficient SOL balance. You need at least 0.01 SOL for token creation. Current balance: ${solBalance.toFixed(4)} SOL`);
    }

    // Generate mint keypair
    const mintKeypair = Keypair.generate();

    console.log('Creating token with mint address:', mintKeypair.publicKey.toBase58());

    // Create mint account transaction
    const transaction = new Transaction();

    // Add create mint instruction
    const lamports = await connection.getMinimumBalanceForRentExemption(82);

    transaction.add(
      SystemProgram.createAccount({
        fromPubkey: userPublicKey,
        newAccountPubkey: mintKeypair.publicKey,
        space: 82,
        lamports,
        programId: TOKEN_PROGRAM_ID,
      })
    );

    // Sign transaction with mint keypair
    transaction.partialSign(mintKeypair);

    // Send transaction through wallet
    const signature = await wallet.sendTransaction(transaction, connection);

    // Wait for confirmation
    await connection.confirmTransaction(signature, 'confirmed');

    console.log('Mint created with signature:', signature);

    // Get or create associated token account
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      {
        publicKey: userPublicKey,
        signTransaction: wallet.signTransaction,
        signAllTransactions: wallet.signAllTransactions,
      },
      mintKeypair.publicKey,
      userPublicKey
    );

    console.log('Token account:', tokenAccount.address.toBase58());

    // Mint tokens to user's account
    const mintSignature = await mintTo(
      connection,
      {
        publicKey: userPublicKey,
        signTransaction: wallet.signTransaction,
        signAllTransactions: wallet.signAllTransactions,
      },
      mintKeypair.publicKey,
      tokenAccount.address,
      userPublicKey,
      tokenSupply * Math.pow(10, 9) // Amount with decimals
    );

    console.log('Tokens minted with signature:', mintSignature);

    return {
      success: true,
      mintAddress: mintKeypair.publicKey.toBase58(),
      signature: mintSignature
    };

  } catch (error) {
    console.error('Token creation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Token creation failed'
    };
  }
}

// Check Solana mainnet connection
export async function checkMainnetConnection(): Promise<boolean> {
  try {
    const slot = await connection.getSlot();
    return slot > 0;
  } catch (error) {
    console.error('Mainnet connection error:', error);
    return false;
  }
}

// Get user's SOL balance
export async function getSolBalance(publicKey: PublicKey): Promise<number> {
  try {
    const balance = await connection.getBalance(publicKey);
    return balance / 1e9; // Convert lamports to SOL
  } catch (error) {
    console.error('Balance fetch error:', error);
    return 0;
  }
}

// Helper to format token mint address for Phantom import
export function getTokenImportUrl(mintAddress: string): string {
  return `https://phantom.app/ul/v1/addToken?address=${mintAddress}`;
}