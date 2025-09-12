import WalletGenerator from '../WalletGenerator';

export default function WalletGeneratorExample() {
  const handleWalletGenerated = (wallet: any) => {
    console.log('Wallet generated:', wallet);
  };

  return <WalletGenerator onWalletGenerated={handleWalletGenerated} />;
}