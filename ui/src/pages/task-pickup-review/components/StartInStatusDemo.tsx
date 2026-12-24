import { PickupDemo } from './pickup-demo/PickupDemo';

// Option B: a task with no status has a Start button in its place.
export function StartInStatusDemo() {
  return (
    <PickupDemo
      option={{ start: 'status' }}
      hint="Press Start on a task. New task and a task's own page have it too, as does the bar that comes up once you select a few."
    />
  );
}
