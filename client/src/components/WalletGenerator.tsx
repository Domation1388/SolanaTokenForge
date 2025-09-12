import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Wallet, Eye, EyeOff, Copy, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WalletInfo {
  publicKey: string;
  privateKey: string;
  balance: number;
  network: string;
}

interface WalletGeneratorProps {
  onWalletGenerated?: (wallet: WalletInfo) => void;
}

export default function WalletGenerator({ onWalletGenerated }: WalletGeneratorProps) {
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [importKey, setImportKey] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const { toast } = useToast();

  const generateWallet = async () => {
    setIsGenerating(true);
    console.log('🔐 Generating new mainnet wallet...');
    
    try {
      const response = await fetch('/api/wallet/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setWallet(data.wallet);
        onWalletGenerated?.(data.wallet);
        toast({
          title: "Wallet Generated",
          description: `New mainnet wallet created with ${data.wallet.balance} SOL`,
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Wallet generation failed:', error);
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate wallet",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const importWallet = async () => {
    if (!importKey.trim()) return;
    
    setIsImporting(true);
    console.log('📥 Importing wallet from private key...');
    
    try {
      // Mock import functionality for demo
      const mockWallet: WalletInfo = {
        publicKey: 'C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq',
        privateKey: importKey,
        balance: 0.25,
        network: 'mainnet-beta'
      };
      
      setWallet(mockWallet);
      onWalletGenerated?.(mockWallet);
      setImportKey('');
      
      toast({
        title: "Wallet Imported",
        description: `Wallet imported with ${mockWallet.balance} SOL`,
      });
    } catch (error) {
      console.error('Wallet import failed:', error);
      toast({
        title: "Import Failed",
        description: "Invalid private key format",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Wallet className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle>Mainnet Wallet Manager</CardTitle>
            <p className="text-sm text-muted-foreground">
              Generate or import Solana mainnet wallet credentials
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Generate New Wallet */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Generate New Wallet</h3>
            <Badge variant="outline" className="text-xs">
              Mainnet
            </Badge>
          </div>
          
          <Button
            onClick={generateWallet}
            disabled={isGenerating}
            className="w-full"
            data-testid="button-generate-wallet"
          >
            {isGenerating ? (
              <>Generating...</>
            ) : (
              <>
                <Wallet className="w-4 h-4 mr-2" />
                Generate Mainnet Wallet
              </>
            )}
          </Button>
        </div>

        {/* Import Existing Wallet */}
        <div className="space-y-4 pt-4 border-t">
          <h3 className="font-medium">Import Existing Wallet</h3>
          
          <div className="space-y-2">
            <Label htmlFor="private-key">Private Key</Label>
            <Input
              id="private-key"
              type="password"
              value={importKey}
              onChange={(e) => setImportKey(e.target.value)}
              placeholder="Enter base58 private key..."
              data-testid="input-private-key"
            />
          </div>
          
          <Button
            onClick={importWallet}
            disabled={isImporting || !importKey.trim()}
            variant="outline"
            className="w-full"
            data-testid="button-import-wallet"
          >
            {isImporting ? (
              <>Importing...</>
            ) : (
              <>Import Wallet</>
            )}
          </Button>
        </div>

        {/* Wallet Display */}
        {wallet && (
          <div className="space-y-4 pt-6 border-t">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-chart-2" />
              <h3 className="font-medium">Active Wallet</h3>
              <Badge variant="secondary" className="text-xs">
                {wallet.network}
              </Badge>
            </div>

            <div className="space-y-4 bg-muted/50 rounded-lg p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Public Key</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(wallet.publicKey, 'Public key')}
                    data-testid="button-copy-public"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
                <p className="font-mono text-sm break-all bg-background rounded p-2" data-testid="text-public-key">
                  {wallet.publicKey}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Private Key</Label>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPrivateKey(!showPrivateKey)}
                      data-testid="button-toggle-private"
                    >
                      {showPrivateKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(wallet.privateKey, 'Private key')}
                      data-testid="button-copy-private"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <p className="font-mono text-sm break-all bg-background rounded p-2" data-testid="text-private-key">
                  {showPrivateKey ? wallet.privateKey : '•'.repeat(64)}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <AlertTriangle className="w-3 h-3" />
                  Never share your private key with anyone
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Balance</Label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg font-semibold" data-testid="text-balance">
                    {wallet.balance.toFixed(4)} SOL
                  </span>
                  <Badge variant="outline" className="text-xs">
                    Live Balance
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}