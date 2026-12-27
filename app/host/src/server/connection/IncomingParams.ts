// The params of a request as they came in on a connection, each by its name, as JSON had them,
// which nothing has checked yet (see RequestParams).
export interface IncomingParams {
  [name: string]: unknown;
}
