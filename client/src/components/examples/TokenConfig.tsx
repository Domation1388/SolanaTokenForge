import TokenConfig from '../TokenConfig';

export default function TokenConfigExample() {
  const mockMetadata = {
    name: "Wrapped Solana",
    symbol: "SOLX",
    description: "A wrapped Solana-style token with built-in transfer fees.",
    image: "https://cryptologos.cc/logos/solana-sol-logo.png",
    external_url: "https://solana.com",
    attributes: [
      { trait_type: "Category", value: "Utility Token" },
      { trait_type: "Network", value: "Solana" }
    ]
  };

  return <TokenConfig metadata={mockMetadata} targetAmount={41500} />;
}