import DeploymentEngine from '../DeploymentEngine';

export default function DeploymentEngineExample() {
  return (
    <DeploymentEngine 
      tokensToMint={285500}
      targetUsdValue={41500}
      onDeploymentStart={() => console.log('Deployment started')}
      onDeploymentComplete={(result) => console.log('Deployment completed:', result)}
    />
  );
}