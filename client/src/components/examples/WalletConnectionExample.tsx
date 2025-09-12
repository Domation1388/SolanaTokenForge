import WalletConnection from '../WalletConnection';

export default function WalletConnectionExample() {
  const handleConnect = () => {
    console.log('Wallet connected in example');
  };

  const handleDisconnect = () => {
    console.log('Wallet disconnected in example');
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <WalletConnection 
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
      />
    </div>
  );
}