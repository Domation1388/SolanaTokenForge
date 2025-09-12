import AddressDisplay, { type TokenAddress } from '../AddressDisplay';

export default function AddressDisplayExample() {
  const addresses: TokenAddress[] = [
    {
      type: 'mint',
      address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
      label: 'Token Mint Address',
      description: 'Main address for your SOLX token - use this to import into Phantom wallet',
      symbol: 'SOLX'
    },
    {
      type: 'account',
      address: '9yKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgBvF',
      label: 'Token Account',
      description: 'Your personal token account holding the minted tokens',
      balance: 1000,
      symbol: 'SOLX'
    }
  ];

  const handleViewExplorer = (address: string) => {
    console.log('Opening address in explorer:', address);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AddressDisplay 
        addresses={addresses}
        onViewExplorer={handleViewExplorer}
      />
    </div>
  );
}