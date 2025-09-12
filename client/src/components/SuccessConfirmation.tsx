import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, ExternalLink, Copy, Wallet, ArrowRight } from "lucide-react";
import { useState } from "react";

interface SuccessConfirmationProps {
  mintAddress: string;
  signature: string;
  walletAddress: string;
  tokenSupply: number;
  totalValue: number;
  onStartNew?: () => void;
}

export default function SuccessConfirmation({
  mintAddress,
  signature,
  walletAddress,
  tokenSupply,
  totalValue,
  onStartNew
}: SuccessConfirmationProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      console.log(`Copied ${field}:`, text);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const truncateAddress = (address: string, chars = 8) => {
    return `${address.slice(0, chars)}...${address.slice(-chars)}`;
  };

  const explorerUrl = `https://explorer.solana.com/tx/${signature}?cluster=mainnet-beta`;

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="card-success-confirmation">
      <CardHeader className="text-center space-y-4">
        <div className="mx-auto w-20 h-20 bg-chart-2/10 rounded-full flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-chart-2" data-testid="icon-success" />
        </div>
        <CardTitle className="text-2xl font-semibold text-chart-2" data-testid="text-success-title">
          Token Deployment Successful!
        </CardTitle>
        <CardDescription className="text-base" data-testid="text-success-description">
          Your wSolana tokens have been created and sent to your wallet
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <Alert className="border-chart-2/30 bg-chart-2/5" data-testid="alert-success-summary">
          <CheckCircle className="h-4 w-4 text-chart-2" />
          <AlertDescription className="text-chart-2">
            <strong>Deployment Complete:</strong> {tokenSupply.toLocaleString()} wSOL tokens worth ${totalValue.toLocaleString()} 
            have been minted and transferred to your wallet address.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <h4 className="font-medium text-lg" data-testid="text-details-title">Token Details</h4>
          
          <div className="grid gap-4">
            <div className="p-4 rounded-lg border bg-card" data-testid="card-token-info">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div data-testid="row-token-name">
                  <span className="text-muted-foreground">Token Name:</span>
                  <div className="font-medium">wSolana</div>
                </div>
                <div data-testid="row-token-symbol">
                  <span className="text-muted-foreground">Symbol:</span>
                  <div className="font-medium">SOL</div>
                </div>
                <div data-testid="row-token-supply">
                  <span className="text-muted-foreground">Total Supply:</span>
                  <div className="font-medium">{tokenSupply.toLocaleString()} tokens</div>
                </div>
                <div data-testid="row-token-value">
                  <span className="text-muted-foreground">Total Value:</span>
                  <div className="font-medium text-chart-2">${totalValue.toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-lg border bg-card" data-testid="card-mint-address">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" data-testid="label-mint-address">Mint Address</span>
                  <Badge variant="secondary" className="text-xs" data-testid="badge-mint-address">Token Contract</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-muted px-2 py-1 rounded" data-testid="text-mint-address">
                    {mintAddress}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(mintAddress, 'mint')}
                    data-testid="button-copy-mint"
                  >
                    <Copy className="w-4 h-4" />
                    {copiedField === 'mint' ? 'Copied!' : ''}
                  </Button>
                </div>
              </div>

              <div className="p-4 rounded-lg border bg-card" data-testid="card-transaction">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" data-testid="label-transaction">Transaction Signature</span>
                  <Badge variant="secondary" className="text-xs" data-testid="badge-transaction">Confirmed</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-muted px-2 py-1 rounded" data-testid="text-signature">
                    {signature}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(signature, 'signature')}
                    data-testid="button-copy-signature"
                  >
                    <Copy className="w-4 h-4" />
                    {copiedField === 'signature' ? 'Copied!' : ''}
                  </Button>
                </div>
              </div>

              <div className="p-4 rounded-lg border bg-card" data-testid="card-wallet">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" data-testid="label-wallet">Your Wallet Address</span>
                  <Badge variant="secondary" className="text-xs" data-testid="badge-wallet">Recipient</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-muted px-2 py-1 rounded" data-testid="text-wallet-address">
                    {walletAddress}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(walletAddress, 'wallet')}
                    data-testid="button-copy-wallet"
                  >
                    <Copy className="w-4 h-4" />
                    {copiedField === 'wallet' ? 'Copied!' : ''}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            variant="outline" 
            className="flex-1" 
            asChild
            data-testid="button-view-transaction"
          >
            <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4 mr-2" />
              View on Solana Explorer
            </a>
          </Button>
          
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => {
              const phantomUrl = `https://phantom.app/ul/v1/addToken?address=${mintAddress}`;
              window.open(phantomUrl, '_blank');
              console.log('Opening Phantom import URL:', phantomUrl);
            }}
            data-testid="button-add-phantom"
          >
            <Wallet className="w-4 h-4 mr-2" />
            Add to Phantom Wallet
          </Button>
        </div>

        {onStartNew && (
          <div className="pt-4 border-t">
            <Button 
              variant="default" 
              className="w-full" 
              onClick={onStartNew}
              data-testid="button-deploy-another"
            >
              Deploy Another Token
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}