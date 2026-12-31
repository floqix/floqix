import { OutsideEvent } from './outsideEvent.ts';

// Docker starting on the local machine.
export class DockerRunning extends OutsideEvent {
  readonly name = 'docker-running';
}
