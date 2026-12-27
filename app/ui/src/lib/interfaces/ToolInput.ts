// What Claude called a tool with, as claude's JSON has it: each of the tool's parameters
// by its name, unknown until the code that reads it has checked what it is, as each tool
// takes its own (see ToolStep).
export interface ToolInput {
  [parameter: string]: unknown;
}
