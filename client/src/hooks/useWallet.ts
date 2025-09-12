import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isValidSolanaAddress } from '@shared/solanaValidation';

interface WalletState {
  isConnected: boolean;
  address: string | null;
  balance: number;
  isConnecting: boolean;
}

// Declare global types for Phantom wallet
declare global {
  interface Window {
    solana?: {
      isPhantom: boolean;
      connect: () => Promise<{ publicKey: { toString: () => string } }>;
      disconnect: () => Promise<void>;
      on: (event: string, callback: (args: any) => void) => void;
      publicKey?: { toString: () => string };
      isConnected: boolean;
      request: (args: { method: string; params?: any }) => Promise<any>;
    };
  }
}

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    balance: 0,
    isConnecting: false
  });
  
  const { toast } = useToast();

  // Check if Phantom is installed
  const isPhantomInstalled = () => {
    return typeof window !== 'undefined' && window.solana && window.solana.isPhantom;
  };

  // Get wallet balance (mock for now - would need RPC call in production)
  const getBalance = async (publicKey: string): Promise<number> => {
    // Mock balance - in production, would call Solana RPC
    return Math.random() * 5 + 0.5; // Random balance between 0.5 and 5.5 SOL
  };

  // Connect to Phantom wallet
  const connect = async () => {
    if (!isPhantomInstalled()) {
      toast({
        title: "Phantom Wallet Not Found",
        description: "Please install Phantom wallet to connect",
        variant: "destructive"
      });
      // Open Phantom install page
      window.open('https://phantom.app/', '_blank');
      return;
    }

    try {
      setWallet(prev => ({ ...prev, isConnecting: true }));
      
      const response = await window.solana!.connect();
      const address = response.publicKey.toString();
      
      if (!isValidSolanaAddress(address)) {
        throw new Error('Invalid wallet address received');
      }

      const balance = await getBalance(address);

      setWallet({
        isConnected: true,
        address,
        balance,
        isConnecting: false
      });

      toast({
        title: "Wallet Connected",
        description: `Connected to ${address.slice(0, 8)}...${address.slice(-8)}`
      });

    } catch (error: any) {
      console.error('Wallet connection failed:', error);
      setWallet(prev => ({ ...prev, isConnecting: false }));
      
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect to Phantom wallet",
        variant: "destructive"
      });
    }
  };

  // Disconnect wallet
  const disconnect = async () => {
    try {
      if (window.solana && window.solana.disconnect) {
        await window.solana.disconnect();
      }

      setWallet({
        isConnected: false,
        address: null,
        balance: 0,
        isConnecting: false
      });

      toast({
        title: "Wallet Disconnected",
        description: "Phantom wallet has been disconnected"
      });

    } catch (error: any) {
      console.error('Wallet disconnection failed:', error);
    }
  };

  // Check for existing connection on load
  useEffect(() => {
    const checkConnection = async () => {
      if (isPhantomInstalled() && window.solana!.isConnected && window.solana!.publicKey) {
        const address = window.solana!.publicKey.toString();
        
        if (isValidSolanaAddress(address)) {
          const balance = await getBalance(address);
          setWallet({
            isConnected: true,
            address,
            balance,
            isConnecting: false
          });
        }
      }
    };

    checkConnection();

    // Listen for wallet events
    if (isPhantomInstalled()) {
      window.solana!.on('connect', () => {
        console.log('Wallet connected');
      });

      window.solana!.on('disconnect', () => {
        setWallet({
          isConnected: false,
          address: null,
          balance: 0,
          isConnecting: false
        });
      });
    }
  }, []);

  return {
    ...wallet,
    connect,
    disconnect,
    isPhantomInstalled: isPhantomInstalled()
  };
}