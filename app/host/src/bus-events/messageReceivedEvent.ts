// The host server has received a message to Claude from the app, for a claude that runs here (see
// Processes, which publishes this). MessageDispatcher subscribes to it, and has the message
// written to that claude.
import { BusEvent } from './busEvent.ts';

export class MessageReceivedEvent extends BusEvent {
  // The process that claude runs as, by the name the app gave it.
  readonly process: string;
  // The message's sequence number among the inputs of the process (see write in Requests).
  readonly input: number;
  // The message, as the line of JSON that claude reads.
  readonly data: string;

  constructor(process: string, input: number, data: string) {
    super();
    this.process = process;
    this.input = input;
    this.data = data;
  }
}
