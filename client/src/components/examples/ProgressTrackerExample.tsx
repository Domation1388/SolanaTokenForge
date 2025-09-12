import ProgressTracker, { type ProgressStep } from '../ProgressTracker';

export default function ProgressTrackerExample() {
  const steps: ProgressStep[] = [
    {
      id: 'wallet',
      title: 'Connect Wallet',
      description: 'Connect your Phantom wallet to proceed',
      status: 'completed'
    },
    {
      id: 'config',
      title: 'Configure Token',
      description: 'Set token name, symbol, and parameters',
      status: 'completed'
    },
    {
      id: 'create',
      title: 'Create Token',
      description: 'Creating SPL token on Solana blockchain',
      status: 'in-progress'
    },
    {
      id: 'metadata',
      title: 'Set Metadata',
      description: 'Attach metadata and configure transfer fees',
      status: 'pending'
    },
    {
      id: 'complete',
      title: 'Token Ready',
      description: 'Token created and ready for use',
      status: 'pending'
    }
  ];

  return (
    <div className="w-full max-w-lg mx-auto">
      <ProgressTracker steps={steps} currentStepIndex={2} />
    </div>
  );
}