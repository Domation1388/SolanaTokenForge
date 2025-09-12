import { Connection, PublicKey, Keypair, Transaction, sendAndConfirmTransaction, SystemProgram } from '@solana/web3.js';
import { 
  createMint, 
  getOrCreateAssociatedTokenAccount, 
  mintTo,
  createSetAuthorityInstruction,
  AuthorityType,
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
  createInitializeTransferFeeConfigInstruction,
  createInitializeMintInstruction,
  ExtensionType,
  getMintLen,
  TYPE_SIZE,
  LENGTH_SIZE
} from '@solana/spl-token';

// Mainnet RPC endpoint
const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);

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

    // Fee collection wallet (where 7.5% goes)
    const feeCollectionWallet = new PublicKey("C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq");

    // Create mint account
    const mintKeypair = Keypair.generate();

    // Calculate space needed for Token-2022 mint with transfer fee extension
    const mintLen = getMintLen([ExtensionType.TransferFeeConfig]);
    
    // Calculate minimum lamports needed for rent exemption
    const lamports = await connection.getMinimumBalanceForRentExemption(mintLen);

    // Create account instruction
    const createAccountInstruction = SystemProgram.createAccount({
      fromPubkey: payerKeypair.publicKey,
      newAccountPubkey: mintKeypair.publicKey,
      space: mintLen,
      lamports,
      programId: TOKEN_2022_PROGRAM_ID,
    });

    // Initialize transfer fee config - 7.5% = 750 basis points
    const transferFeeConfigInstruction = createInitializeTransferFeeConfigInstruction(
      mintKeypair.publicKey, // mint
      feeCollectionWallet, // transfer fee config authority 
      feeCollectionWallet, // withdraw authority
      750, // transfer fee basis points (7.5%)
      BigInt(100000), // maximum fee (in lamports)
      TOKEN_2022_PROGRAM_ID
    );

    // Initialize mint instruction
    const initializeMintInstruction = createInitializeMintInstruction(
      mintKeypair.publicKey, // mint
      9, // decimals (standard for SOL-like tokens)
      walletPublicKey, // mint authority
      walletPublicKey, // freeze authority
      TOKEN_2022_PROGRAM_ID
    );

    // Create and send transaction
    const transaction = new Transaction().add(
      createAccountInstruction,
      transferFeeConfigInstruction,
      initializeMintInstruction
    );

    const createMintSignature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [payerKeypair, mintKeypair]
    );

    console.log(`Token-2022 mint created: ${mintKeypair.publicKey.toBase58()}`);
    console.log(`Transfer fee: 7.5% -> ${feeCollectionWallet.toBase58()}`);

    // Get or create associated token account for the user
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payerKeypair, // Fee payer
      mintKeypair.publicKey, // Mint address
      walletPublicKey, // Owner (user's wallet)
      false, // allowOwnerOffCurve
      undefined, // commitment
      undefined, // confirmOptions
      TOKEN_2022_PROGRAM_ID // Use Token-2022 program
    );

    // Mint tokens to user's account
    const mintSignature = await mintTo(
      connection,
      payerKeypair, // Fee payer
      mintKeypair.publicKey, // Mint address
      tokenAccount.address, // Destination token account
      walletPublicKey, // Mint authority (user's wallet)
      tokenSupply * Math.pow(10, 9), // Amount (adjusted for decimals)
      undefined, // multiSigners
      undefined, // confirmOptions
      TOKEN_2022_PROGRAM_ID // Use Token-2022 program
    );

    return {
      success: true,
      mintAddress: mintKeypair.publicKey.toBase58(),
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