import ValueCalculator from '../ValueCalculator';

export default function ValueCalculatorExample() {
  return (
    <ValueCalculator 
      solPrice={145.32}
      targetUsdAmount={41500}
      tokenSupply={1000000}
    />
  );
}