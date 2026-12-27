// An object read from JSON, such as claude's, or one to write as JSON, whose fields
// haven't been checked: each field's value by its name, unknown until the code that reads
// it has checked what it is.
export interface JsonObject {
  [field: string]: unknown;
}
