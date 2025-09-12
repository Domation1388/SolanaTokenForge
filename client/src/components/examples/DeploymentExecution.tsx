import DeploymentExecution from '../DeploymentExecution';

export default function DeploymentExecutionExample() {
  return (
    <DeploymentExecution 
      tokenSupply={303}
      solPrice={138.42}
      walletAddress="C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq"
      onDeploymentComplete={(result) => 
        console.log('Deployment completed:', result)
      }
    />
  );
}