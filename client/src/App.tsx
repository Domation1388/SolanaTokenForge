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
import { useWallet } from './hooks/useWallet';
import { Coins, Zap } from 'lucide-react';

function SolanaTokenCreator() {
  const wallet = useWallet();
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
      status: wallet.isConnected ? 'completed' : 'pending'
    },
    {
      id: 'config',
      title: 'Configure Token',
      description: 'Set token name, symbol, and parameters',
      status: wallet.isConnected ? (currentStep > 1 ? 'completed' : currentStep === 1 ? 'in-progress' : 'pending') : 'pending'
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
    setCurrentStep(1);
  };

  const handleWalletDisconnect = () => {
    setCurrentStep(0);
    setTransactions([]);
    setTokenAddresses([]);
  };

  const handleCreateToken = async (config: TokenConfig) => {
    console.log('Creating token with configuration:', config);
    
    // Validate wallet connection and address
    if (!wallet.isConnected || !wallet.address) {
      console.error('No wallet connected or wallet address missing');
      return;
    }
    
    setCurrentStep(2);

    try {
      const { apiClient } = await import('./lib/api');
      
      // Create token creation record with actual connected wallet
      const tokenCreationData = {
        walletAddress: wallet.address,
        tokenName: config.name,
        tokenSymbol: config.symbol,
        tokenSupply: config.supply,
        transferFee: config.transferFee,
        metadataUri: config.metadataUri,
        solPrice: priceCalculation?.solPrice,
        usdValue: priceCalculation?.usdValue
      };

      const response = await apiClient.createToken(tokenCreationData);
      console.log('Token creation started:', response);

      // Fetch initial transactions
      const fetchTransactions = async () => {
        try {
          const apiTransactions = await apiClient.getTransactions(response.tokenCreation.id);
          const mappedTransactions: Transaction[] = apiTransactions.map(tx => ({
            id: tx.id,
            type: tx.type,
            status: tx.status,
            signature: tx.signature,
            timestamp: new Date(tx.timestamp),
            details: tx.details,
            error: tx.error
          }));
          setTransactions(mappedTransactions);
        } catch (error) {
          console.error('Error fetching transactions:', error);
        }
      };

      await fetchTransactions();
      setCurrentStep(3);

      // Create actual token on Solana mainnet
      try {
        // Import Solana functionality (will be available after npm install)
        const { createTokenOnMainnet } = await import('./lib/solana');
        
        console.log('Creating token on Solana mainnet...');
        const tokenResult = await createTokenOnMainnet(config, wallet);
        
        if (tokenResult.success && tokenResult.mintAddress && tokenResult.signature) {
          console.log('Token created successfully:', tokenResult);
          
          // Confirm creation on backend
          await apiClient.confirmTokenCreation(response.tokenCreation.id, {
            mintAddress: tokenResult.mintAddress,
            signature: tokenResult.signature
          });
          
          console.log('Token creation confirmed on backend');

          // Fetch updated transactions
          await fetchTransactions();
          setCurrentStep(4);

          // Create token addresses with real data
          const addresses: TokenAddress[] = [
            {
              type: 'mint',
              address: tokenResult.mintAddress,
              label: 'Token Mint Address',
              description: `Main address for your ${config.symbol} token - use this to import into Phantom wallet`,
              symbol: config.symbol
            }
          ];
          setTokenAddresses(addresses);
          setCurrentStep(5);

        } else {
          throw new Error(tokenResult.error || 'Token creation failed');
        }

      } catch (error) {
        console.error('Error during token creation:', error);
        throw error;
      }

    } catch (error) {
      console.error('Error creating token:', error);
      // Handle error state
      const errorTransaction: Transaction[] = [
            type: 'mint',
            address: simulationResult.mintAddress,
            label: 'Token Mint Address',
            description: `Main address for your ${config.symbol} token - use this to import into Phantom wallet`,
            symbol: config.symbol
          },
          {
            type: 'account',
            address: simulationResult.accountAddress,
            label: 'Token Account',
            description: 'Your personal token account holding the minted tokens',
            balance: config.supply,
            symbol: config.symbol
          }
        ];
        setTokenAddresses(addresses);
        setCurrentStep(5);

      } catch (error) {
        console.error('Error during token simulation:', error);
        setCurrentStep(3); // Stay at creation step if simulation fails
      }

    } catch (error) {
      console.error('Error creating token:', error);
      // Handle error state
      const errorTransaction: Transaction = {
        id: Date.now().toString(),
        type: 'token-creation',
        status: 'failed',
        timestamp: new Date(),
        details: `Failed to create ${config.name} (${config.symbol}) token`,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
      setTransactions([errorTransaction]);
    }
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

            {wallet.isConnected && (
              <>
                <PriceCalculator
                  onCalculationUpdate={handlePriceCalculationUpdate}
                />

                <TokenConfiguration
                  onCreateToken={handleCreateToken}
                  disabled={!wallet.isConnected}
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