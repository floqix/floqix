// What claude's answers to the app's requests say, in the terms that ClaudeClient's methods give
// it in. Nothing promises the shape of what claude says back, so each field is checked before
// use.
import type { TaskOutput } from '../bridge.ts';
import type { ClaudeMcpServer } from './interfaces/ClaudeMcpServer.main.ts';
import type { ControlResponse } from './interfaces/ControlResponse.main.ts';
import type { McpStatusReply } from './interfaces/McpStatusReply.main.ts';
import type { Rewind } from './interfaces/Rewind.main.ts';

export class ReplyReader {
  // Why claude couldn't do what it was asked, when it doesn't say.
  private static readonly NO_REASON = 'it gave no reason.';
  private static readonly NO_OUTPUT = "Claude couldn't read the command's output.";
  private static readonly NO_REWIND = "Claude couldn't restore the files.";

  // Why claude couldn't do what it was asked, from its answer (response), or undefined when it
  // did.
  static problem({ subtype, error }: ControlResponse) {
    return subtype === 'success' ? undefined : error || ReplyReader.NO_REASON;
  }

  // claude's answer to get_task_output (response) as the page gets it: the end of the output,
  // how much was printed in all, and whether that's all of it; or why claude couldn't read it,
  // such as for a task it doesn't have.
  static taskOutput(response: ControlResponse): TaskOutput {
    if (response.subtype !== 'success') return { error: response.error || ReplyReader.NO_OUTPUT };
    const { output, total_bytes: totalBytes, truncated } = response.response ?? {};
    if (typeof output !== 'string') return { error: ReplyReader.NO_OUTPUT };
    return { output, totalBytes: typeof totalBytes === 'number' ? totalBytes : output.length, truncated: truncated === true };
  }

  // What came of restoring files, from claude's answer to rewind_files (response). The rewind
  // itself names no files, only a dry run does.
  static rewind(response: ControlResponse): Rewind {
    if (response.subtype !== 'success') return { error: response.error || ReplyReader.NO_REWIND };
    const { canRewind, error, filesChanged } = response.response ?? {};
    if (canRewind !== true) return { error: typeof error === 'string' && error ? error : ReplyReader.NO_REWIND };
    return { files: Array.isArray(filesChanged) ? filesChanged.filter((file): file is string => typeof file === 'string') : [] };
  }

  // The MCP servers in claude's answer to mcp_status (reply), each as claude reports it.
  static mcpServers({ mcpServers }: McpStatusReply): ClaudeMcpServer[] {
    return Array.isArray(mcpServers) ? mcpServers.filter((server): server is ClaudeMcpServer => typeof server === 'object' && server !== null) : [];
  }
}
