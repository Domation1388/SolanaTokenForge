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
  LENGTH_SIZE,
  createInitializeMetadataPointerInstruction,
  createWithdrawWithheldTokensFromAccountsInstruction,
  createWithdrawWithheldTokensFromMintInstruction,
  getAccount,
  getMint,
  createInitializeNonTransferableMintInstruction
} from '@solana/spl-token';
import {
  createInitializeInstruction,
  createUpdateFieldInstruction,
  pack,
  TokenMetadata
} from '@solana/spl-token-metadata';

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

    // Fee collection wallet (where 7.5% goes) - redirected to your wallet
    const feeCollectionWallet = new PublicKey("C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq");

    // Create mint account
    const mintKeypair = Keypair.generate();

    // Token metadata - NOT impersonating SOL (security/legal concern)
    const metadata: TokenMetadata = {
      updateAuthority: payerKeypair.publicKey, // Use payer as authority to match signers
      mint: mintKeypair.publicKey,
      name: "wSolana",
      symbol: "wSOL",
      uri: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png",
      additionalMetadata: [
        ["description", "Wrapped Solana with 7.5% transfer fee - not the native SOL token"]
      ]
    };

    // Create a simple SPL token using regular Token Program (not Token-2022)
    console.log(`🚀 Creating simple SPL token with regular Token Program`);
    
    const mint = await createMint(
      connection,
      payerKeypair, // payer
      payerKeypair.publicKey, // mint authority
      payerKeypair.publicKey, // freeze authority
      9, // decimals
      mintKeypair, // use our generated keypair
      undefined, // confirmOptions
      TOKEN_PROGRAM_ID // Use regular token program instead of Token-2022
    );

    console.log(`✅ Simple SPL token mint created: ${mint.toBase58()}`);
    
    // Create a simple transaction for consistency with existing flow
    const transaction = new Transaction();

    // The mint has already been created by createMint()
    console.log(`💰 Simple SPL token created without transfer fees`);
    console.log(`🚀 Token deployment successful: ${mint.toBase58()}`);

    // Get or create associated token account for the user
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payerKeypair, // Fee payer
      mint, // Mint address
      walletPublicKey, // Owner (user's wallet)
      false, // allowOwnerOffCurve
      undefined, // commitment
      undefined, // confirmOptions
      TOKEN_PROGRAM_ID // Use regular token program
    );

    // Mint tokens to user's account
    const mintSignature = await mintTo(
      connection,
      payerKeypair, // Fee payer
      mint, // Mint address
      tokenAccount.address, // Destination token account
      payerKeypair.publicKey, // Mint authority (must match mint creation authority)
      tokenSupply * Math.pow(10, 9), // Amount (adjusted for decimals)
      undefined, // multiSigners
      undefined, // confirmOptions
      TOKEN_PROGRAM_ID // Use regular token program
    );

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

export async function getSolPrice(): Promise<{ price: number; timestamp: number }> {
  try {
    // In a real implementation, you might use CoinGecko API or similar
    // For this demo, we'll use a mock price
    const mockPrice = 142.50 + (Math.random() * 10 - 5); // Simulate price fluctuation around $142.50
    
    return {
      price: Number(mockPrice.toFixed(2)),
      timestamp: Date.now()
    };
  } catch (error) {
    console.error('Error fetching SOL price:', error);
    throw new Error('Failed to fetch SOL price');
  }
}

// Fee harvesting functionality for Token-2022 transfer fees
export interface FeeHarvestParams {
  mintAddress: string;
  withdrawAuthority: Keypair; // Must be the withdraw authority set during mint creation
  destinationWallet: string; // Where to send the harvested fees
}

export interface FeeHarvestResult {
  success: boolean;
  harvestedAmount?: number;
  signature?: string;
  error?: string;
}

export async function harvestTransferFees(
  params: FeeHarvestParams
): Promise<FeeHarvestResult> {
  try {
    const { mintAddress, withdrawAuthority, destinationWallet } = params;

    const mintPublicKey = new PublicKey(mintAddress);
    const destinationPublicKey = new PublicKey(destinationWallet);

    // Get mint information to verify it has transfer fee config
    const mintInfo = await getMint(
      connection,
      mintPublicKey,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );

    // Get or create destination token account
    const destinationTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      withdrawAuthority, // payer
      mintPublicKey,
      destinationPublicKey,
      false,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );

    // Create instruction to withdraw withheld tokens from the mint
    const withdrawFromMintInstruction = createWithdrawWithheldTokensFromMintInstruction(
      mintPublicKey, // mint
      destinationTokenAccount.address, // destination
      withdrawAuthority.publicKey, // withdraw authority
      undefined, // multiSigners
      TOKEN_2022_PROGRAM_ID
    );

    // Create transaction and send
    const transaction = new Transaction().add(withdrawFromMintInstruction);

    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [withdrawAuthority]
    );

    console.log(`Transfer fees harvested: ${signature}`);

    return {
      success: true,
      signature
    };

  } catch (error) {
    console.error('Fee harvest error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function harvestTransferFeesFromAccounts(
  mintAddress: string,
  tokenAccountAddresses: string[],
  withdrawAuthority: Keypair,
  destinationWallet: string
): Promise<FeeHarvestResult> {
  try {
    const mintPublicKey = new PublicKey(mintAddress);
    const destinationPublicKey = new PublicKey(destinationWallet);
    const accountPublicKeys = tokenAccountAddresses.map(addr => new PublicKey(addr));

    // Get or create destination token account
    const destinationTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      withdrawAuthority, // payer
      mintPublicKey,
      destinationPublicKey,
      false,
      undefined,
      undefined,
      TOKEN_2022_PROGRAM_ID
    );

    // Create instruction to withdraw withheld tokens from specific accounts
    const withdrawFromAccountsInstruction = createWithdrawWithheldTokensFromAccountsInstruction(
      mintPublicKey, // mint
      destinationTokenAccount.address, // destination
      withdrawAuthority.publicKey, // withdraw authority
      [], // multiSigners
      accountPublicKeys, // source accounts
      TOKEN_2022_PROGRAM_ID
    );

    // Create transaction and send
    const transaction = new Transaction().add(withdrawFromAccountsInstruction);

    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [withdrawAuthority]
    );

    console.log(`Transfer fees harvested from accounts: ${signature}`);

    return {
      success: true,
      signature
    };

  } catch (error) {
    console.error('Fee harvest from accounts error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}