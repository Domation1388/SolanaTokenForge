import TransactionMonitor from '../TransactionMonitor';

export default function TransactionMonitorExample() {
  // todo: remove mock functionality - replace with real transaction data
  const mockTransactions = [
    {
      hash: 'dep_abc123xyz789',
      type: 'deployment' as const,
      status: 'confirmed' as const,
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
    },
    {
      hash: 'tx_def456uvw012',
      type: 'transfer' as const,
      status: 'confirmed' as const,
      timestamp: new Date(Date.now() - 240000), // 4 minutes ago
      amount: 285500,
      usdValue: 41500,
    },
    {
      hash: 'tx_ghi789rst345',
      type: 'transfer' as const,
      status: 'pending' as const,
      timestamp: new Date(Date.now() - 60000), // 1 minute ago
      amount: 1000,
      usdValue: 145,
    }
  ];

  return (
    <TransactionMonitor 
      transactions={mockTransactions}
      onViewTransaction={(hash) => console.log('View transaction:', hash)}
    />
  );
}