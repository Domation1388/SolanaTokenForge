import LiquidityDisplay from '../LiquidityDisplay';

export default function LiquidityDisplayExample() {
  return (
    <LiquidityDisplay 
      walletAddress="C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq"
      onLiquidityUpdate={(liquidity) => 
        console.log('Liquidity updated:', liquidity)
      }
    />
  );
}