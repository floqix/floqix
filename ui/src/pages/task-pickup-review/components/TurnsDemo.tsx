import { PickupDemo } from './pickup-demo/PickupDemo';

// Option D: the table's rows are in sections by whose turn it is.
export function TurnsDemo() {
  return <PickupDemo option={{ turns: true }} hint="Set a task to To do: it moves to With Claude, and on to Waiting on you once Claude has finished." />;
}
