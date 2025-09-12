import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface PriceData {
  price: number;
  change24h: number;
  lastUpdated: Date;
}

interface LivePriceTrackerProps {
  onPriceUpdate?: (price: number) => void;
}

export default function LivePriceTracker({ onPriceUpdate }: LivePriceTrackerProps) {
  const [priceData, setPriceData] = useState<PriceData>({
    price: 145.32, // todo: remove mock functionality - replace with real API
    change24h: 2.45,
    lastUpdated: new Date()
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchPrice = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/sol-price');
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      const data = await response.json();
      const newPriceData = {
        price: data.price,
        change24h: data.change24h,
        lastUpdated: new Date(data.lastUpdated)
      };
      setPriceData(newPriceData);
      onPriceUpdate?.(data.price);
    } catch (error) {
      console.error('Price fetch failed:', error);
      // Keep existing price on error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPrice();
    const interval = setInterval(fetchPrice, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const isPositive = priceData.change24h >= 0;

  return (
    <Card className="border-solana-purple/20">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Live SOL Price</CardTitle>
        <button
          onClick={fetchPrice}
          disabled={isLoading}
          className="hover-elevate p-1 rounded-md"
          data-testid="button-refresh-price"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold font-mono" data-testid="text-sol-price">
              ${priceData.price.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Last updated: {priceData.lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          <Badge 
            variant={isPositive ? "default" : "destructive"}
            className="flex items-center gap-1"
            data-testid={`badge-price-change-${isPositive ? 'positive' : 'negative'}`}
          >
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {isPositive ? '+' : ''}{priceData.change24h.toFixed(2)}%
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}