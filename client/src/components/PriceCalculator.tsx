import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DollarSign, TrendingUp, RefreshCw, Calculator } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PriceCalculatorProps {
  onCalculationUpdate?: (calculation: PriceCalculation) => void;
}

export interface PriceCalculation {
  solPrice: number;
  usdValue: number;
  tokenAmount: number;
  lastUpdated: Date;
}

export default function PriceCalculator({ onCalculationUpdate }: PriceCalculatorProps) {
  const [solPrice, setSolPrice] = useState(0);
  const [usdValue, setUsdValue] = useState(42000);
  const [tokenAmount, setTokenAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();

  // TODO: Remove mock functionality - integrate with real CoinGecko API
  const fetchSolPrice = async () => {
    setIsLoading(true);
    console.log('Fetching SOL price from CoinGecko...');
    
    try {
      // Mock API call - replace with real fetch
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockPrice = 98.45 + (Math.random() - 0.5) * 10; // Mock price around $98
      setSolPrice(mockPrice);
      setLastUpdated(new Date());
      
      toast({
        title: "Price Updated",
        description: `SOL price: $${mockPrice.toFixed(2)}`,
      });
    } catch (error) {
      console.error('Failed to fetch SOL price:', error);
      toast({
        title: "Price Fetch Failed",
        description: "Unable to fetch current SOL price",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate token amount based on USD value and SOL price
  useEffect(() => {
    if (solPrice > 0 && usdValue > 0) {
      const calculatedTokens = Math.floor(usdValue / solPrice);
      setTokenAmount(calculatedTokens);
      
      const calculation: PriceCalculation = {
        solPrice,
        usdValue,
        tokenAmount: calculatedTokens,
        lastUpdated: lastUpdated || new Date()
      };
      
      onCalculationUpdate?.(calculation);
    }
  }, [solPrice, usdValue, lastUpdated, onCalculationUpdate]);

  // Fetch initial price on mount
  useEffect(() => {
    fetchSolPrice();
  }, []);

  const handleUsdValueChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    setUsdValue(numValue);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-chart-2/10">
              <Calculator className="w-5 h-5 text-chart-2" />
            </div>
            <div>
              <CardTitle>Price Calculator</CardTitle>
              <p className="text-sm text-muted-foreground">
                Calculate token supply based on USD value
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSolPrice}
            disabled={isLoading}
            data-testid="button-refresh-price"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Current SOL Price</Label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md">
                <DollarSign className="w-4 h-4 text-chart-2" />
                <span className="font-mono text-lg" data-testid="text-sol-price">
                  {solPrice > 0 ? formatCurrency(solPrice) : '---'}
                </span>
              </div>
              {solPrice > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Live
                </Badge>
              )}
            </div>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="usd-value">Target USD Value</Label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="usd-value"
                  type="number"
                  value={usdValue}
                  onChange={(e) => handleUsdValueChange(e.target.value)}
                  className="pl-10"
                  min="0"
                  step="1000"
                  data-testid="input-usd-value"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-muted/50 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Calculation Result:</span>
            <Badge variant="outline">
              {solPrice > 0 ? 'Ready' : 'Awaiting Price'}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Token Amount:</span>
              <span className="font-mono text-lg font-bold" data-testid="text-token-amount">
                {tokenAmount.toLocaleString()} tokens
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total Value:</span>
              <span className="font-mono text-lg" data-testid="text-total-value">
                {formatCurrency(usdValue)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Price per Token:</span>
              <span className="font-mono text-sm" data-testid="text-price-per-token">
                {solPrice > 0 ? formatCurrency(solPrice) : '---'}
              </span>
            </div>
          </div>

          {tokenAmount > 0 && (
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground text-center">
                Minting {tokenAmount.toLocaleString()} tokens worth {formatCurrency(usdValue)} at current SOL price
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}