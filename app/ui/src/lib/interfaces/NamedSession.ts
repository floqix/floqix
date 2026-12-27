// A session by its tab's ID and its title, as the app's own MCP server's tools name one to
// Claude (see SessionFields in src/lib/app-mcp-server/).
export interface NamedSession {
  id: number;
  title: string;
}
