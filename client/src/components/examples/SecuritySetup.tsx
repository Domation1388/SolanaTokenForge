import SecuritySetup from '../SecuritySetup';

export default function SecuritySetupExample() {
  return (
    <SecuritySetup 
      onPrivateKeySet={(key) => console.log('Private key set:', key.substring(0, 10) + '...')}
    />
  );
}