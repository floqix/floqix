// A tool that the app's own MCP server gives Claude (see AppMcpServer in
// appMcpServer.main.ts): its name, as the server names it; its definition, as the server
// gives it to claude, with what Claude reads of when and how to call it, and what it
// takes, in JSON Schema; and call, which does what the tool is for with the arguments
// Claude wrote (input), once it has checked them, and gives back what it tells Claude
// (text), with any images for Claude to see after it (images, each its bytes in base64 and
// its type), and whether that's an error for Claude to fix and call it again (isError).
export interface AppMcpTool {
  readonly name: string;
  readonly definition: object;
  call(input: unknown): { text: string; images?: { data: string; mimeType: string }[]; isError?: boolean };
}
