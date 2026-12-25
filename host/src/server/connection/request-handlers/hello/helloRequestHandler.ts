// Takes the hello that a connection starts with (see Handshake).
import type { Handshake } from '../handshake.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { HelloRequestInput } from './helloRequestInput.ts';
import { HelloRequestOutput } from './helloRequestOutput.ts';

export class HelloRequestHandler extends RequestHandler {
  override readonly needsHello = false;

  private readonly handshake: Handshake;

  constructor(handshake: Handshake) {
    super();
    this.handshake = handshake;
  }

  isMatch(given: RequestInput) {
    return given.method === 'hello';
  }

  handle(given: RequestInput) {
    const input = new HelloRequestInput(given);
    return new HelloRequestOutput(this.handshake.hello(input.protocol, input.kind));
  }
}
