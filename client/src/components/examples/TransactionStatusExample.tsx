import TransactionStatus, { type Transaction } from '../TransactionStatus';

export default function TransactionStatusExample() {
  const transactions: Transaction[] = [
    {
      id: '1',
      type: 'token-creation',
      status: 'confirmed',
      signature: '5J4kVZEsEsKkqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKq',
      timestamp: new Date(Date.now() - 300000),
      details: 'Created SOLX token with 1000 supply'
    },
    {
      id: '2', 
      type: 'metadata-update',
      status: 'confirmed',
      signature: '3H2kVZEsEsKkqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKqGqKq',
      timestamp: new Date(Date.now() - 240000),
      details: 'Updated token metadata and logo'
    },
    {
      id: '3',
      type: 'fee-setting',
      status: 'pending',
      timestamp: new Date(Date.now() - 60000),
      details: 'Setting 7.5% transfer fee'
    }
  ];

  const handleViewExplorer = (signature: string) => {
    console.log('Opening transaction in explorer:', signature);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <TransactionStatus 
        transactions={transactions}
        onViewExplorer={handleViewExplorer}
      />
    </div>
  );
}