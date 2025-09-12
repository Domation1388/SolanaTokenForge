import { useState } from 'react';
import WalletGenerator from '@/components/WalletGenerator';
import TokenDeployer from '@/components/TokenDeployer';
import NetworkMonitor from '@/components/NetworkMonitor';
import ThemeToggle from '@/components/ThemeToggle';
import { Coins, Shield, Activity } from 'lucide-react';

interface WalletInfo {
  publicKey: string;
  privateKey: string;
  balance: number;
  network: string;
}

export default function Home() {
  const [wallet, setWallet] = useState<WalletInfo | null>(null);

  const handleWalletGenerated = (walletInfo: WalletInfo) => {
    setWallet(walletInfo);
    console.log('🔐 Wallet ready for mainnet token deployment:', walletInfo.publicKey);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Coins className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Solana Mainnet Token Deployer</h1>
                <p className="text-sm text-muted-foreground">
                  Professional SPL token creation with transfer fees
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Process Steps Indicator */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className={`p-4 rounded-lg border transition-colors ${
              !wallet ? 'bg-primary/5 border-primary/20' : 'bg-muted/50 border-border'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  !wallet ? 'bg-primary/10' : 'bg-chart-2/10'
                }`}>
                  <Shield className={`w-5 h-5 ${
                    !wallet ? 'text-primary' : 'text-chart-2'
                  }`} />
                </div>
                <div>
                  <h3 className="font-medium">1. Generate Wallet</h3>
                  <p className="text-xs text-muted-foreground">
                    Create mainnet credentials
                  </p>
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-lg border transition-colors ${
              wallet ? 'bg-primary/5 border-primary/20' : 'bg-muted/50 border-border opacity-60'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  wallet ? 'bg-primary/10' : 'bg-muted/20'
                }`}>
                  <Coins className={`w-5 h-5 ${
                    wallet ? 'text-primary' : 'text-muted-foreground'
                  }`} />
                </div>
                <div>
                  <h3 className="font-medium">2. Deploy Token</h3>
                  <p className="text-xs text-muted-foreground">
                    Mint SOLX with transfer fees
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/50 border-border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-chart-3/10">
                  <Activity className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <h3 className="font-medium">3. Monitor Network</h3>
                  <p className="text-xs text-muted-foreground">
                    Live mainnet tracking
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column - Wallet & Token Deployment */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Wallet Generator */}
              <WalletGenerator onWalletGenerated={handleWalletGenerated} />
              
              {/* Token Deployer - Only show when wallet is ready */}
              {wallet && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Wallet Ready - Deploy Tokens</span>
                  </div>
                  <TokenDeployer wallet={wallet} />
                </div>
              )}
              
              {/* Placeholder when no wallet */}
              {!wallet && (
                <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-8 text-center">
                  <Coins className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                  <h3 className="font-medium text-muted-foreground mb-2">Ready for Token Deployment</h3>
                  <p className="text-sm text-muted-foreground">
                    Generate or import a wallet to begin deploying SOLX tokens to Solana mainnet
                  </p>
                </div>
              )}
            </div>

            {/* Right Column - Network Monitor */}
            <div className="space-y-8">
              <NetworkMonitor />
              
              {/* Quick Info Card */}
              <div className="bg-gradient-to-br from-primary/5 to-chart-2/5 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  Mainnet Deployment Features
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-chart-2 rounded-full"></div>
                    Real Solana mainnet transactions
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-chart-2 rounded-full"></div>
                    7.5% transfer fee collection
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-chart-2 rounded-full"></div>
                    Token-2022 program integration
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-chart-2 rounded-full"></div>
                    Live transaction tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-chart-2 rounded-full"></div>
                    Instant token delivery
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/30 mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>
              Professional Solana mainnet token deployment platform
            </p>
            <p className="text-xs">
              ⚠️ Always verify transaction details on Solana Explorer before proceeding
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}