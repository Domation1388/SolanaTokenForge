import TokenConfiguration, { type TokenConfig } from '../TokenConfiguration';

export default function TokenConfigurationExample() {
  const handleCreateToken = (config: TokenConfig) => {
    console.log('Creating token with config in example:', config);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <TokenConfiguration 
        onCreateToken={handleCreateToken}
        disabled={false}
      />
    </div>
  );
}