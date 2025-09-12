import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Rocket, CheckCircle, Clock, AlertCircle, ExternalLink } from "lucide-react";

interface DeploymentExecutionProps {
  tokenSupply: number;
  solPrice: number;
  walletAddress?: string;
  onDeploymentComplete: (result: {
    success: boolean;
    mintAddress?: string;
    signature?: string;
    error?: string;
  }) => void;
}

type DeploymentStep = {
  id: string;
  label: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  description: string;
};

export default function DeploymentExecution({ 
  tokenSupply, 
  solPrice, 
  walletAddress,
  onDeploymentComplete 
}: DeploymentExecutionProps) {
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentSteps, setDeploymentSteps] = useState<DeploymentStep[]>([
    {
      id: 'validate',
      label: 'Validate Configuration',
      status: 'pending',
      description: 'Checking token parameters and wallet'
    },
    {
      id: 'create-mint',
      label: 'Create Token Mint',
      status: 'pending',
      description: 'Creating wSolana token mint account'
    },
    {
      id: 'mint-tokens',
      label: 'Mint Token Supply',
      status: 'pending',
      description: `Minting ${tokenSupply.toLocaleString()} tokens`
    },
    {
      id: 'transfer',
      label: 'Transfer to Wallet',
      status: 'pending',
      description: 'Sending tokens to your wallet address'
    }
  ]);

  const [currentStep, setCurrentStep] = useState(0);
  const progress = Math.round((currentStep / deploymentSteps.length) * 100);

  const updateStepStatus = (stepId: string, status: DeploymentStep['status']) => {
    setDeploymentSteps(prev => 
      prev.map(step => 
        step.id === stepId ? { ...step, status } : step
      )
    );
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    console.log('Deployment started for wSolana token');

    // Simulate deployment steps
    for (let i = 0; i < deploymentSteps.length; i++) {
      const step = deploymentSteps[i];
      
      updateStepStatus(step.id, 'in-progress');
      setCurrentStep(i);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
      
      // Simulate occasional failure (10% chance on non-first steps)
      if (Math.random() < 0.1 && i > 0) {
        updateStepStatus(step.id, 'failed');
        setIsDeploying(false);
        onDeploymentComplete({
          success: false,
          error: `Failed at step: ${step.label}`
        });
        return;
      }
      
      updateStepStatus(step.id, 'completed');
    }

    setCurrentStep(deploymentSteps.length);
    setIsDeploying(false);
    
    // Mock successful deployment result
    const mockResult = {
      success: true,
      mintAddress: 'wSoL9tB2XJ4Zv5e8N9K2M4pQ6RyU7Wx3Yh1Za6Bc8Df4Eg5Fh',
      signature: '2x3B8kM9qP4wJ6yE7hV1nC5rZ8sL3mD0oA9xF2gK7pT4eN6iU8bY5cW1vR0qH3jG'
    };
    
    console.log('Deployment completed successfully:', mockResult);
    onDeploymentComplete(mockResult);
  };

  const getStepIcon = (status: DeploymentStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-chart-2" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-chart-3 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-muted" />;
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="card-deployment-execution">
      <CardHeader className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <Rocket className="w-8 h-8 text-primary" data-testid="icon-rocket" />
        </div>
        <CardTitle className="text-2xl font-semibold" data-testid="text-deployment-title">
          Deploy wSolana Token
        </CardTitle>
        <CardDescription className="text-base" data-testid="text-deployment-description">
          Ready to deploy {tokenSupply.toLocaleString()} wSOL tokens worth $42,000
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="p-4 rounded-lg bg-muted/50 border" data-testid="card-deployment-summary">
          <h4 className="font-medium mb-3" data-testid="text-summary-title">Deployment Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div data-testid="row-token-details">
              <span className="text-muted-foreground">Token:</span>
              <span className="ml-2 font-medium">wSolana (SOL)</span>
            </div>
            <div data-testid="row-supply-details">
              <span className="text-muted-foreground">Supply:</span>
              <span className="ml-2 font-medium">{tokenSupply.toLocaleString()} tokens</span>
            </div>
            <div data-testid="row-value-details">
              <span className="text-muted-foreground">Total Value:</span>
              <span className="ml-2 font-medium text-chart-2">$42,000 USD</span>
            </div>
            <div data-testid="row-price-details">
              <span className="text-muted-foreground">SOL Price:</span>
              <span className="ml-2 font-medium">${solPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {isDeploying && (
          <div className="space-y-4" data-testid="section-deployment-progress">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span data-testid="text-progress-label">Deployment Progress</span>
                <span data-testid="text-progress-percentage">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" data-testid="progress-bar" />
            </div>

            <div className="space-y-3" data-testid="list-deployment-steps">
              {deploymentSteps.map((step, index) => (
                <div 
                  key={step.id} 
                  className={`flex items-start gap-3 p-3 rounded-lg border ${
                    step.status === 'in-progress' ? 'bg-primary/5 border-primary/20' :
                    step.status === 'completed' ? 'bg-chart-2/5 border-chart-2/20' :
                    step.status === 'failed' ? 'bg-destructive/5 border-destructive/20' :
                    'bg-muted/30'
                  }`}
                  data-testid={`step-${step.id}`}
                >
                  {getStepIcon(step.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{step.label}</span>
                      {step.status === 'in-progress' && (
                        <Badge variant="outline" className="text-xs" data-testid={`badge-${step.id}-progress`}>
                          Processing...
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1" data-testid={`text-${step.id}-description`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isDeploying && deploymentSteps.every(step => step.status === 'pending') && (
          <Alert data-testid="alert-ready-deploy">
            <Rocket className="h-4 w-4" />
            <AlertDescription>
              All systems ready for deployment. Click below to start creating your wSolana tokens.
            </AlertDescription>
          </Alert>
        )}

        <Button 
          className="w-full" 
          onClick={handleDeploy}
          disabled={isDeploying}
          size="lg"
          data-testid="button-deploy"
        >
          {isDeploying ? "Deploying..." : "Deploy wSolana Token"}
        </Button>

        {walletAddress && (
          <div className="text-center text-xs text-muted-foreground" data-testid="text-wallet-info">
            Tokens will be sent to: 
            <span className="font-mono ml-1" data-testid="text-wallet-address">
              {walletAddress.substring(0, 8)}...{walletAddress.substring(-8)}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}