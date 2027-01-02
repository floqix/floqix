// Proves that this host knows the pairing code of an app (see PairingCodes).
import os from 'node:os';
import type { PairingCodes } from '../../../../pairing-codes/pairingCodes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { PairRequestInput } from './pairRequestInput.ts';
import { PairRequestOutput } from './pairRequestOutput.ts';

export class PairRequestHandler extends RequestHandler {
  private readonly pairingCodes: PairingCodes;
  private readonly log: (message: string) => void;

  constructor(pairingCodes: PairingCodes, log: (message: string) => void) {
    super();
    this.pairingCodes = pairingCodes;
    this.log = log;
  }

  isMatch(given: RequestInput) {
    return given.method === 'pair';
  }

  handle(given: RequestInput) {
    const input = new PairRequestInput(given);
    const proof = this.pairingCodes.prove(input.key, input.nonce);
    this.log('proved a pairing code');
    return new PairRequestOutput({ proof, user: os.userInfo().username });
  }
}
