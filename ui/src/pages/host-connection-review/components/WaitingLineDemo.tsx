import { ConnectionDemo } from './connection-demo/ConnectionDemo';
import { WaitingLineSteps } from './WaitingLineSteps';

export function WaitingLineDemo() {
  return <ConnectionDemo Steps={WaitingLineSteps} />;
}
