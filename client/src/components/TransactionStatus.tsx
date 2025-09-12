import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, CheckCircle2, AlertCircle, Clock, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface Transaction {
  id: string;
  type: 'token-creation' | 'metadata-update' | 'fee-setting' | 'minting';
  status: 'pending' | 'confirmed' | 'failed';
  signature?: string;
  timestamp: Date;
  details: string;
  error?: string;
}

interface TransactionStatusProps {
  transactions: Transaction[];
  onViewExplorer?: (signature: string) => void;
}

export default function TransactionStatus({ transactions, onViewExplorer }: TransactionStatusProps) {
  const { toast } = useToast();

  const getStatusIcon = (status: Transaction['status']) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-4 h-4 text-chart-2" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-chart-3 animate-pulse" />;
    }
  };

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="default" className="text-xs">Confirmed</Badge>;
      case 'failed':
        return <Badge variant="destructive" className="text-xs">Failed</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="text-xs">Pending</Badge>;
    }
  };

  const copySignature = (signature: string) => {
    navigator.clipboard.writeText(signature);
    toast({
      title: "Signature Copied",
      description: "Transaction signature copied to clipboard",
    });
  };

  const handleViewExplorer = (signature: string) => {
    console.log('Opening transaction in Solscan:', signature);
    onViewExplorer?.(signature);
    // TODO: Remove mock functionality - integrate with real Solscan
    window.open(`https://solscan.io/tx/${signature}`, '_blank');
  };

  const getTransactionTypeLabel = (type: Transaction['type']) => {
    switch (type) {
      case 'token-creation':
        return 'Token Creation';
      case 'metadata-update':
        return 'Metadata Update';
      case 'fee-setting':
        return 'Fee Configuration';
      case 'minting':
        return 'Token Minting';
    }
  };

  if (transactions.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Transaction Status</CardTitle>
          <p className="text-sm text-muted-foreground">
            Transaction history will appear here
          </p>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No transactions yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Transaction Status</CardTitle>
        <p className="text-sm text-muted-foreground">
          Monitor your token creation transactions
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-start gap-4 p-4 rounded-lg border"
              data-testid={`transaction-${transaction.id}`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {getStatusIcon(transaction.status)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm">
                      {getTransactionTypeLabel(transaction.type)}
                    </h4>
                    {getStatusBadge(transaction.status)}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {transaction.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                
                <p className="text-sm text-muted-foreground mb-2">
                  {transaction.details}
                </p>
                
                {transaction.error && (
                  <div className="mb-2 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
                    {transaction.error}
                  </div>
                )}
                
                {transaction.signature && (
                  <div className="flex items-center gap-2">
                    <code 
                      className="text-xs font-mono bg-muted px-2 py-1 rounded flex-1 truncate"
                      data-testid={`signature-${transaction.id}`}
                    >
                      {transaction.signature.slice(0, 20)}...{transaction.signature.slice(-20)}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copySignature(transaction.signature!)}
                      data-testid={`button-copy-${transaction.id}`}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    {transaction.status === 'confirmed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewExplorer(transaction.signature!)}
                        data-testid={`button-explorer-${transaction.id}`}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}