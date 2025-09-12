import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isValidSolanaAddress } from '@shared/solanaValidation';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';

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
  const solanaWallet = useSolanaWallet();

  return {
    isConnected: solanaWallet.connected,
    address: solanaWallet.publicKey?.toBase58() || null,
    connected: solanaWallet.connected,
    publicKey: solanaWallet.publicKey,
    connecting: solanaWallet.connecting,
    wallet: solanaWallet.wallet,
    signTransaction: solanaWallet.signTransaction,
    signAllTransactions: solanaWallet.signAllTransactions,
    sendTransaction: solanaWallet.sendTransaction,
  };
}