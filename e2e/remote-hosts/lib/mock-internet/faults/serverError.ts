import { Answer } from '../web-server/answer.ts';
import { Fault } from './fault.ts';

// The site is there, but down: it answers everything with the status given, such as 503.
export class ServerError extends Fault {
  private readonly status: number;

  constructor(status: number) {
    super();
    this.status = status;
  }

  async answer() {
    return Answer.page('Down', '<h1>Something went wrong</h1>', this.status);
  }
}
