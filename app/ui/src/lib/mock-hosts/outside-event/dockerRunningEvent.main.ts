import { OutsideEvent } from './outsideEvent.main.ts';

// Docker starting on the local machine (see OutsideEvent).
export class DockerRunningEvent extends OutsideEvent {
  readonly name = 'docker-running';
}
