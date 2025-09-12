import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Droplets, Lock, RefreshCw, Eye, DollarSign } from "lucide-react";

interface LiquidityDisplayProps {
  walletAddress: string;
  onLiquidityUpdate?: (liquidity: LiquidityInfo) => void;
}

interface LiquidityInfo {
  address: string;
  solBalance: number;
  usdValue: number;
  isLiquidityOnly: boolean;
  lastUpdated: string;
}

export default function LiquidityDisplay({ walletAddress, onLiquidityUpdate }: LiquidityDisplayProps) {
  const [liquidity, setLiquidity] = useState<LiquidityInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLiquidity = async () => {
    if (!walletAddress) return;

    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Fetching liquidity for wallet:', walletAddress);
      
      const response = await fetch(`/api/wallet/${walletAddress}/balance`);
      if (!response.ok) {
        throw new Error('Failed to fetch wallet balance');
      }
      
      const liquidityData: LiquidityInfo = await response.json();
      setLiquidity(liquidityData);
      onLiquidityUpdate?.(liquidityData);
      
      console.log('Liquidity fetched:', liquidityData);
    } catch (error) {
      console.error('Failed to fetch liquidity:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch liquidity');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLiquidity();
    // Auto-refresh every 30 seconds for real-time updates
    const interval = setInterval(fetchLiquidity, 30000);
    return () => clearInterval(interval);
  }, [walletAddress]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
  };

  return (
    <Card className="w-full" data-testid="card-liquidity-display">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-chart-2/10 rounded-full flex items-center justify-center">
              <Droplets className="w-6 h-6 text-chart-2" data-testid="icon-liquidity" />
            </div>
            <div>
              <CardTitle className="text-xl" data-testid="text-liquidity-title">SOL Liquidity</CardTitle>
              <CardDescription data-testid="text-liquidity-description">
                Non-spendable balance display
              </CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchLiquidity}
            disabled={isLoading}
            data-testid="button-refresh-liquidity"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive" data-testid="alert-liquidity-error">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="p-4 rounded-lg border bg-muted/30" data-testid="card-wallet-info">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Wallet Address</span>
            <Badge variant="secondary" className="text-xs" data-testid="badge-wallet-status">
              {liquidity ? 'Connected' : 'Checking...'}
            </Badge>
          </div>
          <code className="text-xs font-mono bg-muted px-2 py-1 rounded block" data-testid="text-wallet-address">
            {formatAddress(walletAddress)}
          </code>
        </div>

        {isLoading && !liquidity ? (
          <div className="space-y-4" data-testid="section-loading">
            <div className="animate-pulse">
              <div className="h-20 bg-muted rounded-lg mb-4"></div>
              <div className="h-16 bg-muted rounded-lg"></div>
            </div>
          </div>
        ) : liquidity ? (
          <div className="space-y-4" data-testid="section-liquidity-info">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border bg-card" data-testid="card-sol-balance">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">SOL Balance</span>
                  <Eye className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-2xl font-bold" data-testid="text-sol-balance">
                  {liquidity.solBalance.toLocaleString()} SOL
                </div>
                <div className="text-xs text-muted-foreground mt-1" data-testid="text-balance-note">
                  Liquidity representation only
                </div>
              </div>

              <div className="p-4 rounded-lg border bg-card" data-testid="card-usd-value">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">USD Value</span>
                  <DollarSign className="w-4 h-4 text-chart-2" />
                </div>
                <div className="text-2xl font-bold text-chart-2" data-testid="text-usd-value">
                  {formatCurrency(liquidity.usdValue)}
                </div>
                <div className="text-xs text-muted-foreground mt-1" data-testid="text-value-note">
                  Equivalent value
                </div>
              </div>
            </div>

            <Alert className="border-destructive/30 bg-destructive/5" data-testid="alert-non-spendable">
              <Lock className="h-4 w-4 text-destructive" />
              <AlertDescription className="text-destructive">
                <strong>Liquidity Only:</strong> This balance represents liquidity value and cannot be spent or transferred. 
                It shows the equivalent SOL value of your wSolana tokens.
              </AlertDescription>
            </Alert>

            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20" data-testid="card-liquidity-details">
              <h4 className="font-medium mb-3 text-primary" data-testid="text-details-title">Liquidity Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between" data-testid="row-liquidity-type">
                  <span className="text-muted-foreground">Type:</span>
                  <Badge variant="outline" className="text-xs">
                    {liquidity.isLiquidityOnly ? 'Non-Spendable' : 'Spendable'}
                  </Badge>
                </div>
                <div className="flex justify-between" data-testid="row-last-updated">
                  <span className="text-muted-foreground">Last Updated:</span>
                  <span className="font-medium">
                    {new Date(liquidity.lastUpdated).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex justify-between" data-testid="row-status">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant="secondary" className="text-xs">
                    Live Liquidity
                  </Badge>
                </div>
              </div>
            </div>

            {liquidity.isLiquidityOnly && (
              <div className="text-center text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg" data-testid="text-liquidity-disclaimer">
                This liquidity display shows the equivalent value of your wSolana tokens. 
                Transfers will incur a 7.5% fee as configured.
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground" data-testid="text-no-data">
            No liquidity data available
          </div>
        )}
      </CardContent>
    </Card>
  );
}