// How Claude Code reaches an MCP server, as the Skills page reads an McpServer's transport
// (see McpServer): a program it starts on the local machine (StdioMcpTransport), a URL on
// the web (WebMcpTransport), a connector on your claude.ai account (ClaudeAiMcpTransport),
// or the app itself, which answers claude's messages for it (AppMcpTransport).
// McpTransports turns a transport's text into its value.
export abstract class McpTransport {
  // The transport as an McpServer's transport has it, such as stdio.
  abstract readonly text: string;

  // How a server runs, said over what it runs in its details.
  abstract readonly howItRuns: string;

  // Whether a server's details show what it runs, its command or URL, under howItRuns:
  // all but the app's own, which runs nothing.
  abstract readonly showsWhatRuns: boolean;
}
