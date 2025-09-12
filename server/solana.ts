import { Connection, PublicKey, Keypair, Transaction, sendAndConfirmTransaction } from '@solana/web3.js';
import { 
  createMint, 
  getOrCreateAssociatedTokenAccount, 
  mintTo,
  createSetAuthorityInstruction,
  AuthorityType,
  TOKEN_PROGRAM_ID
} from '@solana/spl-token';

// Mainnet RPC endpoint
const MAINNET_RPC = 'https://api.mainnet-beta.solana.com';
const connection = new Connection(MAINNET_RPC, 'confirmed');

export interface TokenCreationParams {
  walletAddress: string;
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

export async function createSolanaToken(
  params: TokenCreationParams,
  payerKeypair: Keypair // This would be provided by the user's wallet signature
): Promise<TokenCreationResult> {
  try {
    const { walletAddress, tokenSymbol, tokenSupply, transferFeePercent } = params;
    
    // Validate wallet address
    let walletPublicKey: PublicKey;
    try {
      walletPublicKey = new PublicKey(walletAddress);
    } catch (error) {
      return { success: false, error: 'Invalid wallet address' };
    }

    // Create mint account
    const mintKeypair = Keypair.generate();
    
    // Create the mint
    const mint = await createMint(
      connection,
      payerKeypair, // Fee payer (user's wallet)
      walletPublicKey, // Mint authority (user's wallet)
      walletPublicKey, // Freeze authority (user's wallet)
      9, // Decimals (standard for SPL tokens)
      mintKeypair // Mint account keypair
    );

    // Get or create associated token account for the user
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payerKeypair, // Fee payer
      mint, // Mint address
      walletPublicKey // Owner (user's wallet)
    );

    // Mint tokens to user's account
    const mintSignature = await mintTo(
      connection,
      payerKeypair, // Fee payer
      mint, // Mint address
      tokenAccount.address, // Destination token account
      walletPublicKey, // Mint authority (user's wallet)
      tokenSupply * Math.pow(10, 9) // Amount (adjusted for decimals)
    );

    // Optional: Set transfer fee (requires additional setup with Token-2022 program)
    // For now, we'll note that transfer fees require the Token-2022 program
    
    return {
      success: true,
      mintAddress: mint.toBase58(),
      signature: mintSignature
    };

  } catch (error) {
    console.error('Token creation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function getConnectionStatus(): Promise<{ connected: boolean; slot?: number }> {
  try {
    const slot = await connection.getSlot();
    return { connected: true, slot };
  } catch (error) {
    return { connected: false };
  }
}

// Helper function to estimate SOL needed for token creation
export async function estimateTokenCreationCost(): Promise<number> {
  try {
    // Rough estimates for mainnet:
    // - Mint account creation: ~0.00144 SOL
    // - Associated token account: ~0.00204 SOL  
    // - Transaction fees: ~0.0001 SOL per transaction
    // Total estimated: ~0.005 SOL
    return 0.005;
  } catch (error) {
    return 0.01; // Conservative estimate if unable to calculate
  }
}