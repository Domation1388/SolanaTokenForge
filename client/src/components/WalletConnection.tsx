import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, Wallet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WalletConnectionProps {
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export default function WalletConnection({ onConnect, onDisconnect }: WalletConnectionProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [solBalance, setSolBalance] = useState(0);
  const { toast } = useToast();

  // TODO: Remove mock functionality - integrate with actual Phantom wallet
  const handleConnect = () => {
    console.log('Connecting to Phantom wallet...');
    // Mock wallet connection
    setIsConnected(true);
    setWalletAddress('7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU');
    setSolBalance(2.45);
    onConnect?.();
    
    toast({
      title: "Wallet Connected",
      description: "Successfully connected to Phantom wallet",
    });
  };

  const handleDisconnect = () => {
    console.log('Disconnecting wallet...');
    setIsConnected(false);
    setWalletAddress('');
    setSolBalance(0);
    onDisconnect?.();
    
    toast({
      title: "Wallet Disconnected",
      description: "Phantom wallet disconnected",
    });
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    toast({
      title: "Address Copied",
      description: "Wallet address copied to clipboard",
    });
  };

  if (!isConnected) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Wallet className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle>Connect Your Wallet</CardTitle>
          <p className="text-muted-foreground">
            Connect your Phantom wallet to start creating SPL tokens
          </p>
        </CardHeader>
        <CardContent className="text-center">
          <Button 
            onClick={handleConnect} 
            size="lg"
            className="w-full"
            data-testid="button-connect-wallet"
          >
            <Wallet className="w-5 h-5 mr-2" />
            Connect Phantom Wallet
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Make sure you have at least 0.01 SOL for transaction fees
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Wallet className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Wallet Connected</CardTitle>
            <Badge variant="secondary" className="mt-1">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Active
            </Badge>
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleDisconnect}
          data-testid="button-disconnect-wallet"
        >
          Disconnect
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            Wallet Address
          </label>
          <div className="flex items-center gap-2 mt-1">
            <code 
              className="flex-1 px-3 py-2 bg-muted rounded-md text-sm font-mono"
              data-testid="text-wallet-address"
            >
              {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
            </code>
            <Button
              variant="outline"
              size="sm"
              onClick={copyAddress}
              data-testid="button-copy-address"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div>
          <label className="text-sm font-medium text-muted-foreground">
            SOL Balance
          </label>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl font-bold" data-testid="text-sol-balance">
              {solBalance.toFixed(3)} SOL
            </span>
            {solBalance < 0.01 && (
              <div className="flex items-center gap-1 text-amber-500">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">Low balance</span>
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Minimum 0.01 SOL required for token creation
          </p>
        </div>
      </CardContent>
    </Card>
  );
}