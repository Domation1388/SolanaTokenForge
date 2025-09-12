import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Activity, Wifi, WifiOff, RefreshCw, Globe, TrendingUp } from 'lucide-react';

interface NetworkStatus {
  connected: boolean;
  slot?: number;
  network: string;
}

export default function NetworkMonitor() {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({ connected: false, network: 'mainnet-beta' });
  const [solPrice, setSolPrice] = useState<{ price: number; timestamp: string; source: string } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    checkNetworkStatus();
    fetchSolPrice();
    
    // Set up intervals for live updates
    const networkInterval = setInterval(checkNetworkStatus, 10000); // Every 10 seconds
    const priceInterval = setInterval(fetchSolPrice, 30000); // Every 30 seconds
    
    return () => {
      clearInterval(networkInterval);
      clearInterval(priceInterval);
    };
  }, []);

  const checkNetworkStatus = async () => {
    try {
      const response = await fetch('/api/solana/status');
      const data = await response.json();
      
      if (data.success) {
        setNetworkStatus(data);
      }
    } catch (error) {
      console.error('Network status check failed:', error);
      setNetworkStatus({ connected: false, network: 'mainnet-beta' });
    }
  };

  const fetchSolPrice = async () => {
    try {
      const response = await fetch('/api/sol/price');
      const data = await response.json();
      
      if (data.success) {
        setSolPrice(data);
      }
    } catch (error) {
      console.error('SOL price fetch failed:', error);
    }
  };

  const refreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([checkNetworkStatus(), fetchSolPrice()]);
    setIsRefreshing(false);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-chart-3/10">
              <Activity className="w-5 h-5 text-chart-3" />
            </div>
            <div>
              <CardTitle>Network Monitor</CardTitle>
              <p className="text-sm text-muted-foreground">
                Live Solana mainnet status and price data
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshAll}
            disabled={isRefreshing}
            data-testid="button-refresh-all"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Network Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Network Status
            </h3>
            <Badge
              variant={networkStatus.connected ? "default" : "destructive"}
              className="flex items-center gap-1"
              data-testid="badge-network-status"
            >
              {networkStatus.connected ? (
                <>
                  <Wifi className="w-3 h-3" />
                  Connected
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3" />
                  Disconnected
                </>
              )}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <span className="text-muted-foreground">Network</span>
              <p className="font-mono font-semibold capitalize" data-testid="text-network">
                {networkStatus.network}
              </p>
            </div>
            {networkStatus.slot && (
              <div className="space-y-1">
                <span className="text-muted-foreground">Current Slot</span>
                <p className="font-mono font-semibold" data-testid="text-current-slot">
                  {networkStatus.slot.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SOL Price */}
        <div className="space-y-3 pt-4 border-t">
          <div className="flex items-center justify-between">
            <h3 className="font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              SOL Price
            </h3>
            <Badge variant="secondary" className="text-xs">
              Live Data
            </Badge>
          </div>

          {solPrice ? (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="text-3xl font-bold text-chart-2" data-testid="text-sol-price-large">
                  ${solPrice.price.toFixed(2)}
                </div>
                <div className="space-y-1 text-sm">
                  <div className="text-muted-foreground">Source: {solPrice.source}</div>
                  <div className="text-muted-foreground">
                    Updated: {formatTimestamp(solPrice.timestamp)}
                  </div>
                </div>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="text-xs text-muted-foreground mb-1">Real-time pricing for token calculations</div>
                <div className="text-sm">
                  <span className="font-medium">1 SOL = </span>
                  <span className="font-mono">${solPrice.price.toFixed(4)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <div className="text-center">
                <RefreshCw className="w-6 h-6 mx-auto mb-2 animate-spin" />
                <p className="text-sm">Loading price data...</p>
              </div>
            </div>
          )}
        </div>

        {/* Live Updates Indicator */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Live updates every 10-30 seconds</span>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></div>
              <span>Live</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}