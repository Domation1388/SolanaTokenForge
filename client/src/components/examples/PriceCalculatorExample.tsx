import PriceCalculator, { type PriceCalculation } from '../PriceCalculator';

export default function PriceCalculatorExample() {
  const handleCalculationUpdate = (calculation: PriceCalculation) => {
    console.log('Price calculation updated in example:', calculation);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <PriceCalculator onCalculationUpdate={handleCalculationUpdate} />
    </div>
  );
}