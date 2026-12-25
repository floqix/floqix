// The params of a request, each checked to be what it should as it's read, as anything can
// come in on a connection. An invalid one is rejected, saying why.
import path from 'node:path';
import { Protocol } from '../../../protocol.ts';
import { Refusal } from '../../../refusal.ts';

export class RequestParams {
  private readonly params: Record<string, unknown>;

  constructor(params: Record<string, unknown>) {
    this.params = params;
  }

  // The param called name, as a string.
  text(name: string) {
    const value = this.params[name];
    if (typeof value !== 'string') throw new Refusal(`${name} has to be a string.`);
    return value;
  }

  // The same, or undefined when the request leaves it out.
  textIfAny(name: string) {
    return this.params[name] === undefined ? undefined : this.text(name);
  }

  texts(name: string) {
    const value = this.params[name];
    if (!Array.isArray(value) || !value.every((each) => typeof each === 'string')) throw new Refusal(`${name} has to be an array of strings.`);
    return value;
  }

  count(name: string, least: number) {
    const value = this.params[name];
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < least) {
      throw new Refusal(`${name} has to be an integer, ${least} or more.`);
    }
    return value;
  }

  flag(name: string) {
    const value = this.params[name];
    if (value !== undefined && typeof value !== 'boolean') throw new Refusal(`${name} has to be true or false.`);
    return value === true;
  }

  // The params of each object in the array called name.
  each(name: string) {
    const value = this.params[name];
    if (!Array.isArray(value) || !value.every((each) => typeof each === 'object' && each !== null)) throw new Refusal(`${name} has to be an array of objects.`);
    return value.map((each) => new RequestParams(each));
  }

  // The folder a request names. A relative path would start from the folder that the server
  // runs in, which the app doesn't know.
  folder() {
    const folder = this.text('folder');
    if (!path.isAbsolute(folder)) throw new Refusal('folder has to be an absolute path.');
    return folder;
  }

  signal() {
    if (this.params.signal === undefined) return undefined;
    const known = Protocol.SIGNALS.find((each) => each === this.params.signal);
    if (!known) throw new Refusal(`signal has to be one of ${Protocol.SIGNALS.join(', ')}.`);
    return known;
  }
}
