import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle, Clock, AlertCircle } from 'lucide-react';

export interface ProgressStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
}

interface ProgressTrackerProps {
  steps: ProgressStep[];
  currentStepIndex: number;
}

export default function ProgressTracker({ steps, currentStepIndex }: ProgressTrackerProps) {
  const getProgressPercentage = () => {
    const completedSteps = steps.filter(step => step.status === 'completed').length;
    return (completedSteps / steps.length) * 100;
  };

  const getStepIcon = (step: ProgressStep, index: number) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-chart-2" />;
      case 'in-progress':
        return <Clock className="w-5 h-5 text-chart-3 animate-pulse" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Circle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStepBadgeVariant = (step: ProgressStep) => {
    switch (step.status) {
      case 'completed':
        return 'default' as const;
      case 'in-progress':
        return 'secondary' as const;
      case 'error':
        return 'destructive' as const;
      default:
        return 'outline' as const;
    }
  };

  const getStepBadgeText = (step: ProgressStep) => {
    switch (step.status) {
      case 'completed':
        return 'Complete';
      case 'in-progress':
        return 'In Progress';
      case 'error':
        return 'Error';
      default:
        return 'Pending';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Token Creation Progress
          <Badge variant="outline">{Math.round(getProgressPercentage())}%</Badge>
        </CardTitle>
        <Progress 
          value={getProgressPercentage()} 
          className="h-2"
          data-testid="progress-bar"
        />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`flex items-start gap-4 p-3 rounded-lg border ${
                index === currentStepIndex ? 'bg-primary/5 border-primary/20' : 'bg-card'
              }`}
              data-testid={`step-${step.id}`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {getStepIcon(step, index)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-sm">{step.title}</h4>
                  <Badge 
                    variant={getStepBadgeVariant(step)}
                    className="text-xs"
                    data-testid={`badge-${step.id}`}
                  >
                    {getStepBadgeText(step)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}