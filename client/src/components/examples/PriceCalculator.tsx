import PriceCalculator from '../PriceCalculator';

export default function PriceCalculatorExample() {
  return (
    <PriceCalculator 
      onCalculationUpdate={(calculation) => 
        console.log('Calculation updated:', calculation)
      }
    />
  );
}