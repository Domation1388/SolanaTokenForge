import React from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Wallet, CheckCircle, AlertCircle } from 'lucide-react';

interface WalletConnectionProps {
  onWalletConnect?: (connected: boolean) => void;
}

export function WalletConnection({ onWalletConnect }: WalletConnectionProps) {
  const { connected, publicKey, connecting } = useWallet();

  React.useEffect(() => {
    onWalletConnect?.(connected);
  }, [connected, onWalletConnect]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="w-5 h-5" />
          Wallet Connection
          {connected && <Badge variant="default" className="ml-auto bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Mainnet</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {connected ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-yellow-500" />
            )}
            <span className="text-sm">
              {connected ? 'Connected to Phantom' : 'Not connected'}
            </span>
          </div>
          <WalletMultiButton className="!bg-purple-600 hover:!bg-purple-700" />
        </div>

        {connected && publicKey && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Wallet Address:</p>
            <p className="text-sm font-mono break-all">
              {publicKey.toBase58()}
            </p>
          </div>
        )}

        {!connected && (
          <div className="text-sm text-muted-foreground">
            Connect your Phantom wallet to create tokens on Solana mainnet. 
            Ensure you have at least 0.01 SOL for transaction fees.
          </div>
        )}
      </CardContent>
    </Card>
  );
}