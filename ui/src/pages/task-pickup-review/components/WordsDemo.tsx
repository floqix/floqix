import { PickupDemo } from './pickup-demo/PickupDemo';

// Option A, on its own: the page says what To do does, and shows it as it happens.
export function WordsDemo() {
  return <PickupDemo option={{}} hint="Click No status on a task and pick To do. Then point at its time under Session, and click Open." />;
}
