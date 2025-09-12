export interface SolPriceResponse {
  price: number;
  timestamp: string;
  source: 'cache' | 'coingecko';
}

export interface TokenCreationRequest {
  walletAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenSupply: number;
  transferFee: number;
  metadataUri?: string;
  solPrice?: number;
  usdValue?: number;
}

export interface TokenCreationResponse {
  success: boolean;
  tokenCreation: {
    id: string;
    walletAddress: string;
    tokenName: string;
    tokenSymbol: string;
    tokenSupply: number;
    transferFee: string;
    metadataUri?: string;
    mintAddress?: string;
    accountAddress?: string;
    solPrice?: string;
    usdValue?: string;
    status: 'pending' | 'creating' | 'completed' | 'failed';
    createdAt: string;
    completedAt?: string;
  };
}

export interface TransactionResponse {
  id: string;
  tokenCreationId: string;
  type: 'token-creation' | 'metadata-update' | 'fee-setting' | 'minting';
  status: 'pending' | 'confirmed' | 'failed';
  signature?: string;
  details: string;
  error?: string;
  timestamp: string;
}

class ApiClient {
  private baseUrl = '/api';

  async fetchSolPrice(): Promise<SolPriceResponse> {
    const response = await fetch(`${this.baseUrl}/price/sol`);
    if (!response.ok) {
      throw new Error(`Failed to fetch SOL price: ${response.statusText}`);
    }
    return response.json();
  }

  async createToken(tokenData: TokenCreationRequest): Promise<TokenCreationResponse> {
    const response = await fetch(`${this.baseUrl}/tokens/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tokenData),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Token creation failed: ${response.statusText}`);
    }
    
    return response.json();
  }

  async getTokenCreation(id: string): Promise<TokenCreationResponse['tokenCreation']> {
    const response = await fetch(`${this.baseUrl}/tokens/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch token creation: ${response.statusText}`);
    }
    return response.json();
  }

  async getTokenCreationsByWallet(address: string): Promise<TokenCreationResponse['tokenCreation'][]> {
    const response = await fetch(`${this.baseUrl}/tokens/wallet/${encodeURIComponent(address)}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch token creations: ${response.statusText}`);
    }
    return response.json();
  }

  async getTransactions(tokenCreationId: string): Promise<TransactionResponse[]> {
    const response = await fetch(`${this.baseUrl}/tokens/${tokenCreationId}/transactions`);
    if (!response.ok) {
      throw new Error(`Failed to fetch transactions: ${response.statusText}`);
    }
    return response.json();
  }

  async confirmTokenCreation(tokenId: string, confirmation: {
    mintAddress: string;
    signature: string;
    accountAddress?: string;
  }): Promise<{
    success: boolean;
    tokenCreation: any;
    message: string;
    importUrl: string;
  }> {
    const response = await fetch(`${this.baseUrl}/tokens/${tokenId}/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(confirmation),
    });

    if (!response.ok) {
      throw new Error('Failed to confirm token creation');
    }

    return await response.json();
  }

  async getSolanaStatus(): Promise<{
    connected: boolean;
    network: string;
    rpcEndpoint: string;
    message: string;
  }> {
    const response = await fetch(`${this.baseUrl}/solana/status`);
    
    if (!response.ok) {
      throw new Error('Failed to get Solana status');
    }

    return await response.json();
  }

  async updateTokenCreation(id: string, updates: Partial<TokenCreationResponse['tokenCreation']>): Promise<TokenCreationResponse['tokenCreation']> {
    const response = await fetch(`${this.baseUrl}/tokens/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Update failed: ${response.statusText}`);
    }
    
    return response.json();
  }
}

export const apiClient = new ApiClient();