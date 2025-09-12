import { useState } from 'react';
import LivePriceTracker from '@/components/LivePriceTracker';
import TokenConfig from '@/components/TokenConfig';
import ValueCalculator from '@/components/ValueCalculator';
import DeploymentEngine from '@/components/DeploymentEngine';
import TransactionMonitor from '@/components/TransactionMonitor';
import ThemeToggle from '@/components/ThemeToggle';
import { Shield, Coins } from 'lucide-react';

interface Transaction {
  hash: string;
  type: 'deployment' | 'transfer';
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: Date;
  amount?: number;
  usdValue?: number;
}

export default function Home() {
  const [solPrice, setSolPrice] = useState(145.32);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const targetUsdAmount = 41500;
  
  // todo: remove mock functionality - replace with metadata from API
  const tokenMetadata = {
    name: "Wrapped Solana",
    symbol: "SOLX",
    description: "A wrapped Solana-style token with built-in transfer fees.",
    image: "https://cryptologos.cc/logos/solana-sol-logo.png",
    external_url: "https://solana.com",
    attributes: [
      { trait_type: "Category", value: "Utility Token" },
      { trait_type: "Network", value: "Solana" }
    ]
  };

  const tokensToMint = Math.floor(targetUsdAmount / solPrice * 1000);

  const handlePriceUpdate = (price: number) => {
    setSolPrice(price);
    console.log('SOL price updated:', price);
  };

  const handleDeploymentComplete = (result: any) => {
    console.log('Deployment completed:', result);
    
    // Add deployment transaction
    setTransactions(prev => [...prev, {
      hash: result.deploymentHash,
      type: 'deployment',
      status: 'confirmed',
      timestamp: new Date(),
    }]);
    
    // Add transfer transaction
    setTimeout(() => {
      setTransactions(prev => [...prev, {
        hash: result.transferHash,
        type: 'transfer',
        status: 'confirmed',
        timestamp: new Date(),
        amount: result.tokensDeployed,
        usdValue: result.usdValue,
      }]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Coins className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold" data-testid="text-app-title">
                  SOLX Token Deployer
                </h1>
                <p className="text-sm text-muted-foreground">
                  Deploy ${targetUsdAmount.toLocaleString()} worth of Wrapped Solana
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                <span>Secure Environment</span>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Price & Config */}
          <div className="space-y-6">
            <LivePriceTracker onPriceUpdate={handlePriceUpdate} />
            <TokenConfig metadata={tokenMetadata} targetAmount={targetUsdAmount} />
          </div>

          {/* Middle Column - Calculator & Deployment */}
          <div className="space-y-6">
            <ValueCalculator 
              solPrice={solPrice} 
              targetUsdAmount={targetUsdAmount}
              tokenSupply={1000000}
            />
            <DeploymentEngine
              tokensToMint={tokensToMint}
              targetUsdValue={targetUsdAmount}
              solPrice={solPrice}
              onDeploymentStart={() => setTransactions([])}
              onDeploymentComplete={handleDeploymentComplete}
            />
          </div>

          {/* Right Column - Transaction Monitor */}
          <div>
            <TransactionMonitor 
              transactions={transactions}
              onViewTransaction={(hash) => {
                console.log('Viewing transaction:', hash);
                window.open(`https://solana.fm/tx/${hash}`, '_blank');
              }}
            />
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 p-6 bg-muted/30 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h3 className="font-medium mb-2">Security</h3>
              <p className="text-muted-foreground">
                Private keys are managed securely via environment variables. No sensitive data is exposed in the frontend.
              </p>
            </div>
            <div>
              <h3 className="font-medium mb-2">Live Pricing</h3>
              <p className="text-muted-foreground">
                SOL prices are fetched from CoinGecko API every 30 seconds to ensure accurate token calculations.
              </p>
            </div>
            <div>
              <h3 className="font-medium mb-2">Recipient Address</h3>
              <p className="text-muted-foreground font-mono text-xs break-all">
                C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}