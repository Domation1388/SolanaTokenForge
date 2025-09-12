import { useState } from "react";
import SecuritySetup from "./SecuritySetup";
import PriceCalculator, { PriceCalculation } from "./PriceCalculator";
import DeploymentExecution from "./DeploymentExecution";
import SuccessConfirmation from "./SuccessConfirmation";
import ThemeToggle from "./ThemeToggle";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, Shield, Calculator, Rocket, CheckCircle } from "lucide-react";

type DeploymentStep = 'setup' | 'configure' | 'deploy' | 'success';

interface DeploymentResult {
  success: boolean;
  mintAddress?: string;
  signature?: string;
  error?: string;
}

export default function TokenDeploymentApp() {
  const [currentStep, setCurrentStep] = useState<DeploymentStep>('setup');
  const [privateKey, setPrivateKey] = useState<string>('');
  const [calculation, setCalculation] = useState<PriceCalculation | null>(null);
  const [deploymentResult, setDeploymentResult] = useState<DeploymentResult | null>(null);
  const [walletAddress] = useState('C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq'); // Mock wallet address

  const handlePrivateKeySet = (key: string) => {
    setPrivateKey(key);
    setCurrentStep('configure');
    console.log('Private key configured, proceeding to configuration');
  };

  const handleCalculationUpdate = (calc: PriceCalculation) => {
    setCalculation(calc);
    console.log('Price calculation updated:', calc);
  };

  const handleDeploymentComplete = (result: DeploymentResult) => {
    setDeploymentResult(result);
    if (result.success) {
      setCurrentStep('success');
      console.log('Deployment completed successfully');
    } else {
      console.error('Deployment failed:', result.error);
    }
  };

  const handleStartNew = () => {
    setCurrentStep('setup');
    setPrivateKey('');
    setCalculation(null);
    setDeploymentResult(null);
    console.log('Starting new token deployment');
  };

  const stepIcons = {
    setup: Shield,
    configure: Calculator,
    deploy: Rocket,
    success: CheckCircle
  };

  const stepLabels = {
    setup: 'Security Setup',
    configure: 'Configure Token',
    deploy: 'Deploy Token',
    success: 'Deployment Complete'
  };

  const getStepStatus = (step: DeploymentStep) => {
    const steps: DeploymentStep[] = ['setup', 'configure', 'deploy', 'success'];
    const currentIndex = steps.indexOf(currentStep);
    const stepIndex = steps.indexOf(step);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50" data-testid="header-main">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Coins className="w-6 h-6 text-primary" data-testid="icon-logo" />
              </div>
              <div>
                <h1 className="text-xl font-semibold" data-testid="text-app-title">wSolana Token Creator</h1>
                <p className="text-sm text-muted-foreground" data-testid="text-app-subtitle">
                  Deploy $42,000 worth of SOL tokens
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="container mx-auto px-4 py-6">
        <Card className="mb-8" data-testid="card-progress-steps">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              {(['setup', 'configure', 'deploy', 'success'] as DeploymentStep[]).map((step, index) => {
                const Icon = stepIcons[step];
                const status = getStepStatus(step);
                
                return (
                  <div key={step} className="flex items-center" data-testid={`step-${step}`}>
                    <div className={`flex items-center gap-3 ${index > 0 ? 'ml-4' : ''}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                        status === 'completed' ? 'bg-chart-2 border-chart-2 text-white' :
                        status === 'current' ? 'bg-primary border-primary text-white' :
                        'bg-muted border-muted-foreground/20 text-muted-foreground'
                      }`}>
                        <Icon className="w-5 h-5" data-testid={`icon-${step}`} />
                      </div>
                      <div className="hidden md:block">
                        <div className={`text-sm font-medium ${
                          status === 'completed' ? 'text-chart-2' :
                          status === 'current' ? 'text-primary' :
                          'text-muted-foreground'
                        }`} data-testid={`label-${step}`}>
                          {stepLabels[step]}
                        </div>
                        <Badge 
                          variant={status === 'current' ? 'default' : 'secondary'} 
                          className="text-xs mt-1"
                          data-testid={`badge-${step}`}
                        >
                          {status === 'completed' ? 'Complete' : 
                           status === 'current' ? 'Active' : 'Pending'}
                        </Badge>
                      </div>
                    </div>
                    {index < 3 && (
                      <div className={`hidden md:block w-16 h-px mx-4 ${
                        getStepStatus((['configure', 'deploy', 'success'] as DeploymentStep[])[index]) === 'completed' 
                          ? 'bg-chart-2' : 'bg-muted'
                      }`} data-testid={`connector-${index}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          {currentStep === 'setup' && (
            <SecuritySetup 
              onPrivateKeySet={handlePrivateKeySet}
              data-testid="section-security-setup"
            />
          )}

          {currentStep === 'configure' && (
            <div className="space-y-8" data-testid="section-configure">
              <PriceCalculator onCalculationUpdate={handleCalculationUpdate} />
              
              {calculation && calculation.tokenAmount > 0 && (
                <div className="flex justify-center">
                  <button
                    onClick={() => setCurrentStep('deploy')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover-elevate active-elevate-2"
                    data-testid="button-proceed-deploy"
                  >
                    Proceed to Deployment
                    <Rocket className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {currentStep === 'deploy' && calculation && (
            <DeploymentExecution
              tokenSupply={calculation.tokenAmount}
              solPrice={calculation.solPrice}
              walletAddress={walletAddress}
              onDeploymentComplete={handleDeploymentComplete}
              data-testid="section-deployment"
            />
          )}

          {currentStep === 'success' && deploymentResult?.success && calculation && (
            <SuccessConfirmation
              mintAddress={deploymentResult.mintAddress!}
              signature={deploymentResult.signature!}
              walletAddress={walletAddress}
              tokenSupply={calculation.tokenAmount}
              totalValue={calculation.usdValue}
              onStartNew={handleStartNew}
              data-testid="section-success"
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t bg-card/30 mt-16" data-testid="footer-main">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p data-testid="text-footer">
              Secure wSolana token deployment on Solana mainnet
            </p>
            <p className="mt-1 text-xs" data-testid="text-footer-warning">
              Always verify transaction details on Solana Explorer
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}