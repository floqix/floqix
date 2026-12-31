// An object as it came in JSON, each value by its name, none of them checked yet, such as a
// request's params (see RequestParams).
export interface JsonObject {
  [name: string]: unknown;
}
