import { useState } from 'react';
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import WalletConnection from "./components/WalletConnection";
import TokenConfiguration, { type TokenConfig } from "./components/TokenConfiguration";
import PriceCalculator, { type PriceCalculation } from "./components/PriceCalculator";
import ProgressTracker, { type ProgressStep } from "./components/ProgressTracker";
import TransactionStatus, { type Transaction } from "./components/TransactionStatus";
import AddressDisplay, { type TokenAddress } from "./components/AddressDisplay";
import ThemeToggle from "./components/ThemeToggle";
import NotFound from "@/pages/not-found";
import { Coins, Zap } from 'lucide-react';

function SolanaTokenCreator() {
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tokenAddresses, setTokenAddresses] = useState<TokenAddress[]>([]);
  const [priceCalculation, setPriceCalculation] = useState<PriceCalculation | null>(null);

  // TODO: Remove mock functionality - integrate with real Solana operations
  const steps: ProgressStep[] = [
    {
      id: 'wallet',
      title: 'Connect Wallet',
      description: 'Connect your Phantom wallet to proceed',
      status: isWalletConnected ? 'completed' : 'pending'
    },
    {
      id: 'config',
      title: 'Configure Token',
      description: 'Set token name, symbol, and parameters',
      status: isWalletConnected ? (currentStep > 1 ? 'completed' : currentStep === 1 ? 'in-progress' : 'pending') : 'pending'
    },
    {
      id: 'create',
      title: 'Create Token',
      description: 'Creating SPL token on Solana blockchain',
      status: currentStep > 2 ? 'completed' : currentStep === 2 ? 'in-progress' : 'pending'
    },
    {
      id: 'metadata',
      title: 'Set Metadata',
      description: 'Attach metadata and configure transfer fees',
      status: currentStep > 3 ? 'completed' : currentStep === 3 ? 'in-progress' : 'pending'
    },
    {
      id: 'complete',
      title: 'Token Ready',
      description: 'Token created and ready for use',
      status: currentStep > 4 ? 'completed' : 'pending'
    }
  ];

  const handleWalletConnect = () => {
    setIsWalletConnected(true);
    setCurrentStep(1);
  };

  const handleWalletDisconnect = () => {
    setIsWalletConnected(false);
    setCurrentStep(0);
    setTransactions([]);
    setTokenAddresses([]);
  };

  const handleCreateToken = (config: TokenConfig) => {
    console.log('Creating token with configuration:', config);
    setCurrentStep(2);

    // Mock token creation process
    const newTransactions: Transaction[] = [
      {
        id: Date.now().toString(),
        type: 'token-creation',
        status: 'pending',
        timestamp: new Date(),
        details: `Creating ${config.name} (${config.symbol}) token with ${config.supply} supply`
      }
    ];

    setTransactions(newTransactions);

    // Simulate transaction completion
    setTimeout(() => {
      const updatedTransactions = newTransactions.map(tx => ({
        ...tx,
        status: 'confirmed' as const,
        signature: '5J4kVZEsEsKkqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKq'
      }));
      setTransactions(updatedTransactions);
      setCurrentStep(3);

      // Add metadata transaction
      setTimeout(() => {
        const metadataTransaction: Transaction = {
          id: (Date.now() + 1).toString(),
          type: 'metadata-update',
          status: 'confirmed',
          signature: '3H2kVZEsEsKkqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKq',
          timestamp: new Date(),
          details: `Updated metadata and set ${config.transferFee}% transfer fee`
        };
        setTransactions(prev => [...prev, metadataTransaction]);
        setCurrentStep(4);

        // Add token addresses
        const addresses: TokenAddress[] = [
          {
            type: 'mint',
            address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
            label: 'Token Mint Address',
            description: `Main address for your ${config.symbol} token - use this to import into Phantom wallet`,
            symbol: config.symbol
          },
          {
            type: 'account',
            address: '9yKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgBvF',
            label: 'Token Account',
            description: 'Your personal token account holding the minted tokens',
            balance: config.supply,
            symbol: config.symbol
          }
        ];
        setTokenAddresses(addresses);
        setCurrentStep(5);
      }, 2000);
    }, 3000);
  };

  const handlePriceCalculationUpdate = (calculation: PriceCalculation) => {
    setPriceCalculation(calculation);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Coins className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold" data-testid="text-app-title">Solana Token Creator</h1>
                <p className="text-sm text-muted-foreground">Professional SPL token creation platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {priceCalculation && (
                <Badge variant="outline" className="hidden md:flex items-center gap-2">
                  <Zap className="w-3 h-3" />
                  SOL: ${priceCalculation.solPrice.toFixed(2)}
                </Badge>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-2 space-y-6">
            <WalletConnection
              onConnect={handleWalletConnect}
              onDisconnect={handleWalletDisconnect}
            />

            {isWalletConnected && (
              <>
                <PriceCalculator
                  onCalculationUpdate={handlePriceCalculationUpdate}
                />

                <TokenConfiguration
                  onCreateToken={handleCreateToken}
                  disabled={!isWalletConnected}
                />

                {tokenAddresses.length > 0 && (
                  <AddressDisplay
                    addresses={tokenAddresses}
                    onViewExplorer={(address) => console.log('View explorer:', address)}
                  />
                )}
              </>
            )}
          </div>

          {/* Right Column - Progress & Status */}
          <div className="space-y-6">
            <ProgressTracker
              steps={steps}
              currentStepIndex={currentStep}
            />

            {transactions.length > 0 && (
              <TransactionStatus
                transactions={transactions}
                onViewExplorer={(signature) => console.log('View transaction:', signature)}
              />
            )}

            {/* Information Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Zap className="w-4 h-4" />
                  Quick Start Guide
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>1. Connect your Phantom wallet</p>
                <p>2. Ensure you have at least 0.01 SOL for fees</p>
                <p>3. Configure your token parameters</p>
                <p>4. Create your SPL token</p>
                <p>5. Import the mint address to Phantom</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={SolanaTokenCreator} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;