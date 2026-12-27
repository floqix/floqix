import type { AskedPermission } from './AskedPermission.main.ts';

// A tool that the app's own MCP server gives Claude (see AppMcpServer in
// appMcpServer.main.ts): its name, as the server names it; its definition, as the server
// gives it to claude, with what Claude reads of when and how to call it, and what it
// takes, in JSON Schema; and call, which does what the tool is for with the arguments
// Claude wrote (input), once it has checked them, and gives back what it tells Claude
// (text), with any images for Claude to see after it (images, each its bytes in base64 and
// its type), and whether that's an error for Claude to fix and call it again (isError).
//
// A tool that needs your permission each time also has asks: what the chat asks you when
// Claude calls it with input, if anything (see AskedPermission), as there's nothing to ask
// when input is wrong, for call to say so. Its definition marks it as one that only you may answer for
// (anthropic/requiresUserInteraction), so Claude Code asks you in every permission mode, even
// Bypass Permissions, but for Don't Ask, in which it denies the call itself.
export interface AppMcpTool {
  readonly name: string;
  readonly definition: object;
  call(input: unknown): { text: string; images?: { data: string; mimeType: string }[]; isError?: boolean };
  asks?(input: unknown): AskedPermission;
}
