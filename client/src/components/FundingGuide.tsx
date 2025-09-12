import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wallet, ExternalLink, AlertTriangle, Copy, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FundingGuideProps {
  walletAddress: string;
  requiredSol: number;
  currentBalance: number;
  onRefresh?: () => void;
}

export default function FundingGuide({ 
  walletAddress, 
  requiredSol, 
  currentBalance, 
  onRefresh 
}: FundingGuideProps) {
  const { toast } = useToast();

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    toast({
      title: "Address Copied",
      description: "Wallet address copied to clipboard",
    });
  };

  const openExplorer = () => {
    window.open(`https://solscan.io/account/${walletAddress}`, '_blank');
  };

  return (
    <Card className="w-full border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-950/20">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/50">
            <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <CardTitle className="text-orange-800 dark:text-orange-200">
              Wallet Funding Required
            </CardTitle>
            <p className="text-sm text-orange-600 dark:text-orange-400">
              Add SOL to complete mainnet token deployment
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Funding Summary */}
        <div className="bg-white/60 dark:bg-black/20 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Current Balance</span>
              <p className="font-mono font-semibold text-orange-600" data-testid="text-current-balance">
                {currentBalance.toFixed(4)} SOL
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Required Amount</span>
              <p className="font-mono font-semibold text-chart-2" data-testid="text-required-sol">
                ~{requiredSol.toFixed(3)} SOL
              </p>
            </div>
          </div>
          
          <div className="pt-2 border-t border-orange-200/50">
            <span className="text-muted-foreground text-sm">Amount Needed</span>
            <p className="font-mono text-lg font-bold text-orange-700 dark:text-orange-400" data-testid="text-amount-needed">
              {Math.max(0, requiredSol - currentBalance).toFixed(4)} SOL
            </p>
          </div>
        </div>

        {/* Wallet Address */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Wallet Address</span>
            <Badge variant="outline" className="text-xs">
              Mainnet
            </Badge>
          </div>
          
          <div className="flex items-center gap-2 p-3 bg-white/60 dark:bg-black/20 rounded-md">
            <Wallet className="w-4 h-4 text-muted-foreground" />
            <code className="flex-1 text-sm font-mono break-all" data-testid="text-wallet-address">
              {walletAddress}
            </code>
            <Button
              variant="ghost"
              size="sm"
              onClick={copyAddress}
              data-testid="button-copy-address"
            >
              <Copy className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={openExplorer}
            variant="outline"
            className="flex-1"
            data-testid="button-view-explorer"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View on Explorer
          </Button>
          
          {onRefresh && (
            <Button
              onClick={onRefresh}
              className="flex-1"
              data-testid="button-refresh-balance"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Check Balance
            </Button>
          )}
        </div>

        {/* Funding Instructions */}
        <div className="pt-4 border-t border-orange-200/50 space-y-3">
          <h4 className="font-medium text-orange-800 dark:text-orange-200">
            How to Fund Your Wallet:
          </h4>
          <ol className="text-sm space-y-2 text-orange-700 dark:text-orange-300">
            <li className="flex items-start gap-2">
              <span className="font-semibold">1.</span>
              <span>Copy the wallet address above</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold">2.</span>
              <span>Send at least {requiredSol.toFixed(3)} SOL from your exchange or another wallet</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold">3.</span>
              <span>Wait for confirmation (usually 1-2 minutes)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold">4.</span>
              <span>Click "Check Balance" to verify funds received</span>
            </li>
          </ol>
        </div>

        <div className="p-3 bg-orange-100/50 dark:bg-orange-900/20 rounded-md">
          <p className="text-xs text-orange-600 dark:text-orange-400">
            ⚠️ <strong>Important:</strong> This is a real mainnet deployment. Only send SOL you can afford to use for transaction fees.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}