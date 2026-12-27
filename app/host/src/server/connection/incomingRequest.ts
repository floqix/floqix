// A request that came in on a connection, read from its line of JSON and checked to be one:
// its ID, its method and its params, which each request's own input checks further (see
// RequestParams).
import type { IncomingParams } from './IncomingParams.ts';
import { InvalidRequest } from './invalidRequest.ts';

export class IncomingRequest {
  readonly id: number | string;
  readonly method: string;
  readonly params: IncomingParams;

  private constructor(id: number | string, method: string, params: IncomingParams) {
    this.id = id;
    this.method = method;
    this.params = params;
  }

  // The request in line, with no params when it has none. Throws an InvalidRequest when
  // line isn't one, saying why.
  static read(line: string) {
    const request = IncomingRequest.parse(line);
    const id = IncomingRequest.isObject(request) && (typeof request.id === 'number' || typeof request.id === 'string') ? request.id : null;
    if (!IncomingRequest.isObject(request) || id === null || typeof request.method !== 'string') {
      throw new InvalidRequest('A request has an id, a method and its params.', id);
    }
    return new IncomingRequest(id, request.method, IncomingRequest.isObject(request.params) ? request.params : {});
  }

  private static parse(line: string): unknown {
    try {
      return JSON.parse(line);
    } catch {
      throw new InvalidRequest("A request wasn't JSON.", null);
    }
  }

  // Whether value is an object, as a request is, and its params too, with fields by their names.
  private static isObject(value: unknown): value is IncomingParams {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
