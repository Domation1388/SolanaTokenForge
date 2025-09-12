import TokenDeployer from '../TokenDeployer';

export default function TokenDeployerExample() {
  const mockWallet = {
    publicKey: 'C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq',
    privateKey: '2w7VD3H4X9rZkN1pN8vR5nE3LqY6jT8zF4mX6kV9hL2sQ1wD4vT7gP8zK3nE6mR9j',
    balance: 0.25,
    network: 'mainnet-beta'
  };

  return <TokenDeployer wallet={mockWallet} />;
}