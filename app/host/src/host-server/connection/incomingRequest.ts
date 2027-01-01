// A request that came in on a connection, read from its line of JSON and checked to be one:
// its ID, its method and its params, which each request's own input checks further (see
// RequestParams).
import type { JsonObject } from '../../protocol/interfaces/JsonObject.ts';
import { InvalidRequest } from './invalidRequest.ts';

export class IncomingRequest {
  // The request's ID, as it came: a string, as the app sends, or a number, as a server sends
  // the version it tries out (see DownloadedServer). Its answer has it back as it is, and
  // nothing else reads it.
  readonly id: unknown;
  readonly method: string;
  readonly params: JsonObject;

  private constructor(id: unknown, method: string, params: JsonObject) {
    this.id = id;
    this.method = method;
    this.params = params;
  }

  // The request in line, with no params when it has none. Throws an InvalidRequest when
  // line isn't one, saying why, with its ID when it has one.
  static read(line: string) {
    const request = IncomingRequest.parse(line);
    const id = IncomingRequest.isObject(request) && (typeof request.id === 'number' || typeof request.id === 'string') ? request.id : undefined;
    if (!IncomingRequest.isObject(request) || id === undefined || typeof request.method !== 'string') {
      throw new InvalidRequest('A request has an id, a method and its params.', id);
    }
    return new IncomingRequest(id, request.method, IncomingRequest.isObject(request.params) ? request.params : {});
  }

  private static parse(line: string): unknown {
    try {
      return JSON.parse(line);
    } catch {
      throw new InvalidRequest("A request wasn't JSON.");
    }
  }

  private static isObject(value: unknown): value is JsonObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
