import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Rocket, DollarSign, Coins, ArrowRight, ExternalLink, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import FundingGuide from './FundingGuide';

interface WalletInfo {
  publicKey: string;
  privateKey: string;
  balance: number;
  network: string;
}

interface DeploymentResult {
  success: boolean;
  mintAddress?: string;
  deploymentHash?: string;
  metadataHash?: string;
  transferHash?: string;
  tokensDeployed?: number;
  usdValue?: number;
  feeCollectorAddress?: string;
  transferFeeRate?: string;
  error?: string;
}

interface TokenDeployerProps {
  wallet: WalletInfo;
}

export default function TokenDeployer({ wallet }: TokenDeployerProps) {
  const [targetAmount, setTargetAmount] = useState(42000);
  const [recipientAddress, setRecipientAddress] = useState('C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq');
  const [feeRecipientAddress, setFeeRecipientAddress] = useState('C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq');
  const [solPrice, setSolPrice] = useState(0);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentProgress, setDeploymentProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [deploymentResult, setDeploymentResult] = useState<DeploymentResult | null>(null);
  const { toast } = useToast();

  // Fetch SOL price on component mount
  useEffect(() => {
    fetchSolPrice();
  }, []);

  const fetchSolPrice = async () => {
    try {
      const response = await fetch('/api/sol/price');
      const data = await response.json();
      
      if (data.success) {
        setSolPrice(data.price);
        toast({
          title: "Price Updated",
          description: `SOL price: $${data.price.toFixed(2)} (${data.source})`,
        });
      }
    } catch (error) {
      console.error('Failed to fetch SOL price:', error);
      toast({
        title: "Price Fetch Failed",
        description: "Using fallback price data",
        variant: "destructive"
      });
    }
  };

  const deployToken = async () => {
    if (solPrice === 0) {
      toast({
        title: "Missing SOL Price",
        description: "Please refresh SOL price before deploying",
        variant: "destructive"
      });
      return;
    }

    setIsDeploying(true);
    setDeploymentProgress(0);
    setCurrentStep('Initializing deployment...');
    console.log('🚀 Starting mainnet token deployment...');

    try {
      // Simulate deployment progress
      const steps = [
        'Connecting to Solana mainnet...',
        'Creating token mint with transfer fees...',
        'Setting up metadata on-chain...',
        'Minting tokens to recipient...',
        'Configuring fee collection...',
        'Finalizing deployment...'
      ];

      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(steps[i]);
        setDeploymentProgress((i + 1) * (100 / steps.length));
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const response = await fetch('/api/token/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetUsdAmount: targetAmount,
          solPrice,
          recipientAddress,
          feeRecipientAddress,
          walletPrivateKey: wallet.privateKey
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setDeploymentResult(result);
        setCurrentStep('Deployment completed successfully!');
        setDeploymentProgress(100);
        
        toast({
          title: "Token Deployed Successfully!",
          description: `${result.tokensDeployed} SOLX tokens sent to ${recipientAddress.slice(0, 8)}...`,
        });

        console.log('✅ Deployment successful:', result);
      } else {
        setDeploymentResult(result);
        setCurrentStep('Deployment failed');
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Token deployment failed:', error);
      setCurrentStep('Deployment failed');
      toast({
        title: "Deployment Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const calculateTokens = () => {
    if (solPrice === 0) return 0;
    return Math.floor(targetAmount / solPrice);
  };

  const openExplorer = (signature: string) => {
    window.open(`https://solscan.io/tx/${signature}`, '_blank');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-chart-1/10">
            <Rocket className="w-5 h-5 text-chart-1" />
          </div>
          <div>
            <CardTitle>Mainnet Token Deployer</CardTitle>
            <p className="text-sm text-muted-foreground">
              Deploy SOLX tokens with 7.5% transfer fees to mainnet
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Deployment Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="target-amount">Target USD Value</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="target-amount"
                type="number"
                value={targetAmount}
                onChange={(e) => setTargetAmount(Number(e.target.value))}
                className="pl-10"
                data-testid="input-target-amount"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Current SOL Price</Label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md">
                <DollarSign className="w-4 h-4 text-chart-2" />
                <span className="font-mono" data-testid="text-sol-price">
                  {solPrice > 0 ? `$${solPrice.toFixed(2)}` : '---'}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={fetchSolPrice} data-testid="button-refresh-price">
                Refresh
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="recipient">Recipient Address</Label>
          <Input
            id="recipient"
            value={recipientAddress}
            onChange={(e) => setRecipientAddress(e.target.value)}
            placeholder="Solana wallet address"
            className="font-mono text-sm"
            data-testid="input-recipient"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fee-recipient">Fee Collection Address</Label>
          <Input
            id="fee-recipient"
            value={feeRecipientAddress}
            onChange={(e) => setFeeRecipientAddress(e.target.value)}
            placeholder="Fee collection wallet address"
            className="font-mono text-sm"
            data-testid="input-fee-recipient"
          />
        </div>

        {/* Calculation Display */}
        <div className="p-4 bg-muted/50 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Deployment Summary:</span>
            <Badge variant="outline">
              {solPrice > 0 ? 'Ready' : 'Awaiting Price'}
            </Badge>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tokens to Deploy:</span>
              <span className="font-mono font-semibold" data-testid="text-tokens-calculated">
                {calculateTokens().toLocaleString()} SOLX
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transfer Fee Rate:</span>
              <span className="font-semibold text-chart-4">7.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Value:</span>
              <span className="font-mono font-semibold">${targetAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Deployment Button */}
        <Button
          onClick={deployToken}
          disabled={isDeploying || solPrice === 0}
          className="w-full"
          size="lg"
          data-testid="button-deploy-token"
        >
          {isDeploying ? (
            <>
              <Coins className="w-4 h-4 mr-2 animate-pulse" />
              Deploying to Mainnet...
            </>
          ) : (
            <>
              <Rocket className="w-4 h-4 mr-2" />
              Deploy SOLX Token to Mainnet
            </>
          )}
        </Button>

        {/* Deployment Progress */}
        {isDeploying && (
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{Math.round(deploymentProgress)}%</span>
              </div>
              <Progress value={deploymentProgress} className="h-2" />
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-deployment-step">
              {currentStep}
            </p>
          </div>
        )}

        {/* Deployment Results */}
        {deploymentResult && deploymentResult.success && (
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-chart-2" />
              <h3 className="font-medium">Deployment Successful!</h3>
            </div>

            <div className="space-y-3 bg-chart-2/10 rounded-lg p-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Token Mint Address</Label>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-sm bg-background rounded p-2 flex-1" data-testid="text-mint-address">
                    {deploymentResult.mintAddress}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openExplorer(deploymentResult.mintAddress!)}
                    data-testid="button-view-mint"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-xs text-muted-foreground">Tokens Deployed</Label>
                  <p className="font-mono font-semibold" data-testid="text-tokens-deployed">
                    {deploymentResult.tokensDeployed?.toLocaleString()} SOLX
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Transfer Fee Rate</Label>
                  <p className="font-semibold text-chart-4" data-testid="text-fee-rate">
                    {deploymentResult.transferFeeRate}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Transaction Signatures</Label>
                <div className="space-y-1">
                  {deploymentResult.deploymentHash && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Mint:</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openExplorer(deploymentResult.deploymentHash!)}
                        className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                        data-testid="button-view-deployment"
                      >
                        {deploymentResult.deploymentHash.slice(0, 8)}...
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  )}
                  {deploymentResult.transferHash && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground">Transfer:</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openExplorer(deploymentResult.transferHash!)}
                        className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                        data-testid="button-view-transfer"
                      >
                        {deploymentResult.transferHash.slice(0, 8)}...
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Display with Funding Guide */}
        {deploymentResult && !deploymentResult.success && (
          <div className="space-y-4 pt-4 border-t">
            {deploymentResult.walletAddress && deploymentResult.requiredSol && deploymentResult.currentBalance !== undefined ? (
              <FundingGuide
                walletAddress={deploymentResult.walletAddress}
                requiredSol={deploymentResult.requiredSol}
                currentBalance={deploymentResult.currentBalance}
                onRefresh={async () => {
                  try {
                    const response = await fetch(`/api/wallet/balance/${deploymentResult.walletAddress}`);
                    const data = await response.json();
                    if (data.success) {
                      toast({
                        title: "Balance Updated",
                        description: `Current balance: ${data.balance.toFixed(4)} SOL`,
                      });
                      if (data.balance >= deploymentResult.requiredSol) {
                        setDeploymentResult(null);
                        toast({
                          title: "Wallet Funded!",
                          description: "You can now proceed with token deployment",
                        });
                      }
                    }
                  } catch (error) {
                    toast({
                      title: "Balance Check Failed",
                      description: "Unable to check wallet balance",
                      variant: "destructive"
                    });
                  }
                }}
              />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  <h3 className="font-medium">Deployment Failed</h3>
                </div>
                <div className="bg-destructive/10 rounded-lg p-4">
                  <p className="text-sm text-destructive" data-testid="text-error-message">
                    {deploymentResult.error}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}