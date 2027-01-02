// How the mock claude says it was started, in the first line it prints (see MockClaudeProgram):
// its arguments, the folder it runs in, and its NODE_OPTIONS, which is null when it has none.
export interface MockClaudeStart {
  args: string[];
  cwd: string;
  nodeOptions: unknown;
}
