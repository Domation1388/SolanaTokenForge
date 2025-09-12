import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Activity, ExternalLink, Clock, CheckCircle2 } from 'lucide-react';

interface Transaction {
  hash: string;
  type: 'deployment' | 'transfer';
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: Date;
  amount?: number;
  usdValue?: number;
}

interface TransactionMonitorProps {
  transactions: Transaction[];
  onViewTransaction?: (hash: string) => void;
}

export default function TransactionMonitor({ transactions, onViewTransaction }: TransactionMonitorProps) {
  const getStatusIcon = (status: Transaction['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-solana-warning" />;
      case 'confirmed':
        return <CheckCircle2 className="h-4 w-4 text-solana-green" />;
      case 'failed':
        return <Activity className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'confirmed':
        return 'default';
      case 'failed':
        return 'destructive';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Transaction Monitor
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No transactions yet</p>
            <p className="text-sm">Deploy your first token to see transaction history</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx, index) => (
              <div 
                key={tx.hash} 
                className="border rounded-lg p-3 hover-elevate"
                data-testid={`transaction-${index}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(tx.status)}
                    <span className="font-medium capitalize">
                      {tx.type}
                    </span>
                    <Badge variant={getStatusColor(tx.status)}>
                      {tx.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {tx.timestamp.toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Hash:</span>
                    <span className="font-mono text-xs" data-testid={`text-hash-${index}`}>
                      {tx.hash.substring(0, 8)}...{tx.hash.substring(tx.hash.length - 8)}
                    </span>
                  </div>
                  
                  {tx.amount && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Amount:</span>
                      <span className="font-mono" data-testid={`text-amount-${index}`}>
                        {tx.amount.toLocaleString()} SOLX
                      </span>
                    </div>
                  )}
                  
                  {tx.usdValue && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">USD Value:</span>
                      <span className="font-mono text-solana-green" data-testid={`text-usd-value-${index}`}>
                        ${tx.usdValue.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                  onClick={() => onViewTransaction?.(tx.hash)}
                  data-testid={`button-view-transaction-${index}`}
                >
                  <ExternalLink className="h-3 w-3 mr-2" />
                  View on Solana Explorer
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}