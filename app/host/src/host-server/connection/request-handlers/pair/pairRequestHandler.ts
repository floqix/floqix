// Proves that this host knows the pairing code of an app (see PairingCodes).
import os from 'node:os';
import type { PairingCodes } from '../../../../pairing-codes/pairingCodes.ts';
import { Refusal } from '../../../../protocol/refusal.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { PairRequestInput } from './pairRequestInput.ts';
import { PairRequestOutput } from './pairRequestOutput.ts';

export class PairRequestHandler extends RequestHandler {
  private readonly pairingCodes?: PairingCodes;
  private readonly log: (message: string) => void;

  constructor(log: (message: string) => void, pairingCodes?: PairingCodes) {
    super();
    this.pairingCodes = pairingCodes;
    this.log = log;
  }

  isMatch(given: RequestInput) {
    return given.method === 'pair';
  }

  handle(given: RequestInput) {
    if (!this.pairingCodes) throw new Refusal('This host server keeps no pairing codes.');
    const input = new PairRequestInput(given);
    const proof = this.pairingCodes.prove(input.key, input.nonce);
    this.log('proved a pairing code');
    return new PairRequestOutput({ proof, user: os.userInfo().username });
  }
}
