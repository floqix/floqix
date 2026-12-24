import { PickupDemo } from './pickup-demo/PickupDemo';

// Option C: a task with no session has a Start button where its session will be.
export function StartInSessionDemo() {
  return <PickupDemo option={{ start: 'session' }} hint="Press Start under Session, or set a task to To do. Its session takes Start's place, and a click opens it." />;
}
