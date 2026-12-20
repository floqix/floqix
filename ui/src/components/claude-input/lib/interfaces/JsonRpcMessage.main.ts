// An MCP message, in JSON-RPC 2.0, that claude sends an MCP server the app runs (see
// ArtifactServer in artifactServer.main.ts): a request, which has an ID (id) and waits for
// the answer with that ID, or a notification, which has none and waits for nothing. Each
// names what it asks (method) and passes what goes with it (params): the protocol version
// claude speaks, for initialize, and the tool's name and arguments, for tools/call.
export interface JsonRpcMessage {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: { protocolVersion?: unknown; name?: unknown; arguments?: unknown };
}
