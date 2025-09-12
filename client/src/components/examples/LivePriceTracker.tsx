import LivePriceTracker from '../LivePriceTracker';

export default function LivePriceTrackerExample() {
  return (
    <LivePriceTracker 
      onPriceUpdate={(price) => console.log('Price updated:', price)} 
    />
  );
}