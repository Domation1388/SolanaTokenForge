import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Rocket, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface DeploymentEngineProps {
  onDeploymentStart?: () => void;
  onDeploymentComplete?: (result: any) => void;
  tokensToMint: number;
  targetUsdValue: number;
}

type DeploymentStatus = 'ready' | 'deploying' | 'transferring' | 'completed' | 'error';

export default function DeploymentEngine({ 
  onDeploymentStart, 
  onDeploymentComplete, 
  tokensToMint,
  targetUsdValue 
}: DeploymentEngineProps) {
  const [status, setStatus] = useState<DeploymentStatus>('ready');
  const [progress, setProgress] = useState(0);
  const [deploymentHash, setDeploymentHash] = useState<string>('');
  const [transferHash, setTransferHash] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleDeploy = async () => {
    try {
      setStatus('deploying');
      setProgress(10);
      onDeploymentStart?.();
      
      // todo: remove mock functionality - replace with real Solana deployment
      console.log('Starting token deployment...');
      
      // Simulate deployment steps
      setProgress(30);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setProgress(60);
      const mockDeploymentHash = 'dep_' + Math.random().toString(36).substr(2, 9);
      setDeploymentHash(mockDeploymentHash);
      console.log('Token deployed with hash:', mockDeploymentHash);
      
      setStatus('transferring');
      setProgress(75);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setProgress(90);
      const mockTransferHash = 'tx_' + Math.random().toString(36).substr(2, 9);
      setTransferHash(mockTransferHash);
      console.log('Transfer completed with hash:', mockTransferHash);
      
      setProgress(100);
      setStatus('completed');
      
      onDeploymentComplete?.({
        deploymentHash: mockDeploymentHash,
        transferHash: mockTransferHash,
        tokensDeployed: tokensToMint,
        usdValue: targetUsdValue
      });
      
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Deployment failed');
      console.error('Deployment error:', err);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'ready':
        return <Rocket className="h-5 w-5" />;
      case 'deploying':
      case 'transferring':
        return <Loader2 className="h-5 w-5 animate-spin" />;
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-solana-green" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-destructive" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'ready':
        return 'Ready to Deploy';
      case 'deploying':
        return 'Deploying SOLX Token...';
      case 'transferring':
        return 'Transferring Tokens...';
      case 'completed':
        return 'Deployment Completed';
      case 'error':
        return 'Deployment Failed';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'ready':
        return 'secondary';
      case 'deploying':
      case 'transferring':
        return 'default';
      case 'completed':
        return 'default';
      case 'error':
        return 'destructive';
    }
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            Deployment Engine
          </div>
          <Badge variant={getStatusColor()} data-testid={`badge-status-${status}`}>
            {getStatusText()}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(status === 'deploying' || status === 'transferring') && (
          <div className="space-y-2">
            <Progress value={progress} className="w-full" data-testid="progress-deployment" />
            <p className="text-sm text-muted-foreground text-center">
              {progress}% Complete
            </p>
          </div>
        )}

        {status === 'ready' && (
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-medium">Deployment Summary</h4>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Tokens to mint:</span>
                  <span className="font-mono" data-testid="text-summary-tokens">{tokensToMint.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>USD Value:</span>
                  <span className="font-mono" data-testid="text-summary-usd">${targetUsdValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Recipient:</span>
                  <span className="font-mono text-xs">C5jU...enCNq</span>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={handleDeploy}
              className="w-full"
              size="lg"
              data-testid="button-deploy"
            >
              <Rocket className="h-4 w-4 mr-2" />
              Deploy SOLX Token & Transfer ${targetUsdValue.toLocaleString()}
            </Button>
          </div>
        )}

        {status === 'completed' && (
          <div className="space-y-3">
            <div className="bg-solana-green/10 border border-solana-green/20 rounded-lg p-4 space-y-2">
              <h4 className="font-medium text-solana-green">✓ Deployment Successful</h4>
              <div className="text-sm space-y-1">
                <div>
                  <span className="text-muted-foreground">Deployment Hash:</span>
                  <p className="font-mono text-xs break-all" data-testid="text-deployment-hash">{deploymentHash}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Transfer Hash:</span>
                  <p className="font-mono text-xs break-all" data-testid="text-transfer-hash">{transferHash}</p>
                </div>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => {
                setStatus('ready');
                setProgress(0);
                setDeploymentHash('');
                setTransferHash('');
              }}
              className="w-full"
              data-testid="button-deploy-another"
            >
              Deploy Another Token
            </Button>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <h4 className="font-medium text-destructive">Deployment Failed</h4>
            <p className="text-sm text-muted-foreground mt-1" data-testid="text-error-message">{error}</p>
            <Button 
              variant="outline" 
              onClick={() => {
                setStatus('ready');
                setError('');
                setProgress(0);
              }}
              className="w-full mt-3"
              data-testid="button-retry"
            >
              Try Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}