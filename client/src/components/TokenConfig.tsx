import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Coins, ExternalLink, Shield } from 'lucide-react';

interface TokenMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  external_url: string;
  attributes: Array<{
    trait_type: string;
    value: string;
  }>;
}

interface TokenConfigProps {
  metadata: TokenMetadata;
  targetAmount: number;
}

export default function TokenConfig({ metadata, targetAmount }: TokenConfigProps) {
  return (
    <Card className="border-solana-green/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-solana-purple" />
          Token Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <img 
            src={metadata.image} 
            alt={metadata.name}
            className="h-12 w-12 rounded-full"
            data-testid="img-token-logo"
          />
          <div>
            <h3 className="font-semibold text-lg" data-testid="text-token-name">
              {metadata.name} ({metadata.symbol})
            </h3>
            <p className="text-sm text-muted-foreground" data-testid="text-token-description">
              {metadata.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Target Deployment</h4>
            <div className="text-2xl font-bold font-mono text-solana-green" data-testid="text-target-amount">
              ${targetAmount.toLocaleString()}
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Recipient Address</h4>
            <div className="text-sm font-mono break-all text-muted-foreground" data-testid="text-recipient-address">
              C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {metadata.attributes.map((attr, index) => (
            <Badge key={index} variant="secondary" data-testid={`badge-attribute-${index}`}>
              {attr.trait_type}: {attr.value}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Shield className="h-4 w-4 text-solana-green" />
          <span className="text-muted-foreground">Private key secured via environment variables</span>
        </div>

        {metadata.external_url && (
          <a 
            href={metadata.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-solana-purple hover:underline"
            data-testid="link-external-url"
          >
            <ExternalLink className="h-4 w-4" />
            View on Solana.com
          </a>
        )}
      </CardContent>
    </Card>
  );
}