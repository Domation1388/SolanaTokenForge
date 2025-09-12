import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calculator, ArrowRight } from 'lucide-react';

interface ValueCalculatorProps {
  solPrice: number;
  targetUsdAmount: number;
  tokenSupply?: number;
}

export default function ValueCalculator({ solPrice, targetUsdAmount, tokenSupply = 1000000 }: ValueCalculatorProps) {
  const tokensToMint = Math.floor(targetUsdAmount / solPrice * 1000); // Assuming 1 SOL = 1000 tokens ratio
  const totalValueUsd = (tokensToMint / 1000) * solPrice;

  return (
    <Card className="border-solana-teal/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-solana-teal" />
          Value Calculation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Target USD Value</p>
            <p className="text-xl font-bold font-mono text-solana-green" data-testid="text-target-usd">
              ${targetUsdAmount.toLocaleString()}
            </p>
          </div>
          
          <div className="flex items-center justify-center">
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </div>
          
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">SOLX Tokens</p>
            <p className="text-xl font-bold font-mono text-solana-purple" data-testid="text-tokens-to-mint">
              {tokensToMint.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Current SOL Price:</span>
            <span className="font-mono" data-testid="text-current-sol-price">${solPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Token Ratio:</span>
            <span className="font-mono">1 SOL = 1,000 SOLX</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Total Supply:</span>
            <span className="font-mono" data-testid="text-total-supply">{tokenSupply.toLocaleString()}</span>
          </div>
          <div className="border-t pt-2 flex justify-between font-medium">
            <span>Actual Value:</span>
            <span className="font-mono text-solana-green" data-testid="text-actual-value">
              ${totalValueUsd.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center">
          Calculation updates automatically with live SOL price
        </div>
      </CardContent>
    </Card>
  );
}