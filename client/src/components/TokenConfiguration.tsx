import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Coins, Settings, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TokenConfigurationProps {
  onCreateToken?: (config: TokenConfig) => void;
  disabled?: boolean;
}

export interface TokenConfig {
  name: string;
  symbol: string;
  decimals: number;
  supply: number;
  transferFee: number;
  maxFee: number;
  metadataUri: string;
  description: string;
}

export default function TokenConfiguration({ onCreateToken, disabled = false }: TokenConfigurationProps) {
  const [config, setConfig] = useState<TokenConfig>({
    name: 'Wrapped Solana',
    symbol: 'SOLX',
    decimals: 9,
    supply: 1000,
    transferFee: 7.5,
    maxFee: 1000000000,
    metadataUri: 'https://raw.githubusercontent.com/coinbaseofficial398-sketch/950227a2cd804dab682714566e5d2cb5/main/metadata.json',
    description: 'A wrapped version of Solana with transfer fees'
  });

  const { toast } = useToast();

  const handleInputChange = (field: keyof TokenConfig, value: string | number) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTransferFeeChange = (value: number[]) => {
    setConfig(prev => ({
      ...prev,
      transferFee: value[0]
    }));
  };

  const handleCreateToken = () => {
    console.log('Creating token with config:', config);
    
    // Basic validation
    if (!config.name.trim() || !config.symbol.trim()) {
      toast({
        title: "Validation Error",
        description: "Token name and symbol are required",
        variant: "destructive"
      });
      return;
    }

    if (config.supply <= 0) {
      toast({
        title: "Validation Error", 
        description: "Token supply must be greater than 0",
        variant: "destructive"
      });
      return;
    }

    onCreateToken?.(config);
    
    toast({
      title: "Token Creation Started",
      description: `Creating ${config.supply} ${config.symbol} tokens...`
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Coins className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle>Token Configuration</CardTitle>
            <p className="text-sm text-muted-foreground">
              Configure your SPL token parameters
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="token-name">Token Name</Label>
            <Input
              id="token-name"
              value={config.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="e.g., Wrapped Solana"
              disabled={disabled}
              data-testid="input-token-name"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="token-symbol">Token Symbol</Label>
            <Input
              id="token-symbol"
              value={config.symbol}
              onChange={(e) => handleInputChange('symbol', e.target.value.toUpperCase())}
              placeholder="e.g., SOLX"
              maxLength={10}
              disabled={disabled}
              data-testid="input-token-symbol"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={config.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Brief description of your token..."
            rows={3}
            disabled={disabled}
            data-testid="input-description"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="supply">Token Supply</Label>
            <Input
              id="supply"
              type="number"
              value={config.supply}
              onChange={(e) => handleInputChange('supply', parseFloat(e.target.value) || 0)}
              min="1"
              disabled={disabled}
              data-testid="input-supply"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="decimals">Decimals</Label>
            <Input
              id="decimals"
              type="number"
              value={config.decimals}
              onChange={(e) => handleInputChange('decimals', parseInt(e.target.value) || 9)}
              min="0"
              max="18"
              disabled={disabled}
              data-testid="input-decimals"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Transfer Fee: {config.transferFee}%
            </Label>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Info className="w-3 h-3" />
              Revenue generating
            </Badge>
          </div>
          <Slider
            value={[config.transferFee]}
            onValueChange={handleTransferFeeChange}
            max={25}
            min={0}
            step={0.1}
            disabled={disabled}
            data-testid="slider-transfer-fee"
          />
          <div className="text-sm text-muted-foreground">
            Fee charged on each token transfer (0% - 25%)
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="metadata-uri">Metadata URI</Label>
          <Input
            id="metadata-uri"
            value={config.metadataUri}
            onChange={(e) => handleInputChange('metadataUri', e.target.value)}
            placeholder="https://your-metadata.json"
            disabled={disabled}
            data-testid="input-metadata-uri"
          />
          <div className="text-sm text-muted-foreground">
            JSON metadata URL for token logo and extended information
          </div>
        </div>

        <Button
          onClick={handleCreateToken}
          disabled={disabled}
          size="lg"
          className="w-full"
          data-testid="button-create-token"
        >
          <Coins className="w-5 h-5 mr-2" />
          Create Token
        </Button>
      </CardContent>
    </Card>
  );
}