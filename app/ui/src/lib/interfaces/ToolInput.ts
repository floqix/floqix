// What Claude called a tool with, as claude gives it in JSON: each of the tool's
// parameters, by its name.
export interface ToolInput {
  [field: string]: unknown;
}
