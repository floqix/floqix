// An event of a process is lost, as it couldn't be kept, such as when the disk is full. The app
// never gets it, so a chat whose claude says something then only goes quiet (see Processes,
// which publishes this).
import { BusEvent } from './busEvent.ts';

export class ProcessEventLostEvent extends BusEvent {
  // The process, by the name the app gave it.
  readonly process: string;

  constructor(process: string) {
    super();
    this.process = process;
  }
}
