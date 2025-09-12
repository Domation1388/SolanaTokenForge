import SuccessConfirmation from '../SuccessConfirmation';

export default function SuccessConfirmationExample() {
  return (
    <SuccessConfirmation 
      mintAddress="wSoL9tB2XJ4Zv5e8N9K2M4pQ6RyU7Wx3Yh1Za6Bc8Df4Eg5Fh"
      signature="2x3B8kM9qP4wJ6yE7hV1nC5rZ8sL3mD0oA9xF2gK7pT4eN6iU8bY5cW1vR0qH3jG"
      walletAddress="C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq"
      tokenSupply={303}
      totalValue={42000}
      onStartNew={() => console.log('Starting new deployment')}
    />
  );
}