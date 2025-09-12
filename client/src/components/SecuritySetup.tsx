import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Shield, AlertTriangle } from "lucide-react";

interface SecuritySetupProps {
  onPrivateKeySet: (privateKey: string) => void;
  isLoading?: boolean;
}

export default function SecuritySetup({ onPrivateKeySet, isLoading = false }: SecuritySetupProps) {
  const [privateKey, setPrivateKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  const handleSubmit = async () => {
    if (!privateKey.trim()) return;
    
    setIsValidating(true);
    // Simulate validation
    setTimeout(() => {
      console.log('Private key validation triggered');
      onPrivateKeySet(privateKey.trim());
      setIsValidating(false);
    }, 1000);
  };

  const isValidKey = privateKey.length > 20; // Basic length validation

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="card-security-setup">
      <CardHeader className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <Shield className="w-8 h-8 text-primary" data-testid="icon-shield" />
        </div>
        <CardTitle className="text-2xl font-semibold" data-testid="text-security-title">
          Secure Private Key Setup
        </CardTitle>
        <CardDescription className="text-base" data-testid="text-security-description">
          Enter your Solana private key to deploy wSolana tokens worth $42,000
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <Alert className="border-destructive/30 bg-destructive/5" data-testid="alert-security-warning">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-destructive">
            <strong>Security Warning:</strong> Your private key will be stored securely as an environment variable. 
            Never share your private key with anyone.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <Label htmlFor="private-key" className="text-sm font-medium" data-testid="label-private-key">
            Solana Private Key
          </Label>
          <div className="relative">
            <Input
              id="private-key"
              type={showKey ? "text" : "password"}
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder="Enter your Solana private key (base64 or bs58 format)"
              className="pr-12 font-mono text-sm"
              data-testid="input-private-key"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
              onClick={() => setShowKey(!showKey)}
              data-testid="button-toggle-visibility"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground" data-testid="text-key-format">
            Supports base64, bs58, JSON array, or comma-separated formats
          </p>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/50 border" data-testid="card-token-preview">
            <h4 className="font-medium mb-2" data-testid="text-deployment-preview">Deployment Preview</h4>
            <div className="text-sm space-y-1 text-muted-foreground">
              <div data-testid="text-token-name">Token Name: <span className="font-medium text-foreground">wSolana</span></div>
              <div data-testid="text-token-symbol">Symbol: <span className="font-medium text-foreground">SOL</span></div>
              <div data-testid="text-token-value">Total Value: <span className="font-medium text-chart-2">$42,000 USD</span></div>
            </div>
          </div>

          <Button 
            className="w-full" 
            onClick={handleSubmit}
            disabled={!isValidKey || isValidating || isLoading}
            data-testid="button-setup-complete"
          >
            {isValidating ? "Validating Key..." : "Set Up Private Key"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}