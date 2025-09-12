import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, ExternalLink, Wallet, Coins } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface TokenAddress {
  type: 'mint' | 'account';
  address: string;
  label: string;
  description: string;
  balance?: number;
  symbol?: string;
}

interface AddressDisplayProps {
  addresses: TokenAddress[];
  onViewExplorer?: (address: string) => void;
}

export default function AddressDisplay({ addresses, onViewExplorer }: AddressDisplayProps) {
  const { toast } = useToast();

  const copyAddress = (address: string, label: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Address Copied",
      description: `${label} address copied to clipboard`,
    });
  };

  const handleViewExplorer = (address: string) => {
    console.log('Opening address in Solscan:', address);
    onViewExplorer?.(address);
    // TODO: Remove mock functionality - integrate with real Solscan
    window.open(`https://solscan.io/address/${address}`, '_blank');
  };

  const getAddressIcon = (type: TokenAddress['type']) => {
    return type === 'mint' ? (
      <Coins className="w-5 h-5 text-primary" />
    ) : (
      <Wallet className="w-5 h-5 text-chart-2" />
    );
  };

  const getAddressBadge = (type: TokenAddress['type']) => {
    return type === 'mint' ? (
      <Badge variant="default" className="text-xs">Mint</Badge>
    ) : (
      <Badge variant="secondary" className="text-xs">Account</Badge>
    );
  };

  if (addresses.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Token Addresses</CardTitle>
          <p className="text-sm text-muted-foreground">
            Token addresses will appear here after creation
          </p>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Coins className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No addresses to display</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Token Addresses</CardTitle>
        <p className="text-sm text-muted-foreground">
          Important addresses for your token
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {addresses.map((addressInfo, index) => (
            <div
              key={`${addressInfo.type}-${index}`}
              className="flex items-start gap-4 p-4 rounded-lg border"
              data-testid={`address-${addressInfo.type}-${index}`}
            >
              <div className="flex-shrink-0 p-2 rounded-full bg-primary/10">
                {getAddressIcon(addressInfo.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm">{addressInfo.label}</h4>
                    {getAddressBadge(addressInfo.type)}
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">
                  {addressInfo.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <code 
                      className="flex-1 px-3 py-2 bg-muted rounded text-xs font-mono truncate"
                      data-testid={`address-value-${index}`}
                    >
                      {addressInfo.address}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyAddress(addressInfo.address, addressInfo.label)}
                      data-testid={`button-copy-address-${index}`}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewExplorer(addressInfo.address)}
                      data-testid={`button-explorer-address-${index}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </div>
                  
                  {addressInfo.balance !== undefined && addressInfo.symbol && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Balance: </span>
                      <span className="font-mono font-bold" data-testid={`balance-${index}`}>
                        {addressInfo.balance.toLocaleString()} {addressInfo.symbol}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium text-sm mb-2">Import to Phantom Wallet</h4>
          <p className="text-sm text-muted-foreground mb-3">
            To see your tokens in Phantom wallet, copy the <strong>Token Mint Address</strong> and add it as a custom token.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Wallet className="w-4 h-4" />
            <span>Phantom → Settings → Manage Token List → Add Custom Token</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}