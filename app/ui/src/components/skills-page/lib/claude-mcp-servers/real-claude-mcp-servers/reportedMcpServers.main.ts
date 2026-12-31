// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers that a claude reports it has, and how each is, which it's started to
// say without calling the model, for the Skills page (see ListedMcpServers in
// listedMcpServers.main.ts). claude starts connecting to its servers as it starts, and says of
// each whether it's connected, failed, waiting for you to sign in, or still connecting
// (pending). So it's asked every POLL_MS until it has finished connecting; or, once it has had
// its time, what it said last is the answer.
import { setTimeout as sleep } from 'node:timers/promises';
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import type { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';
import type { ClaudeMcpServer } from '../../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import { OneOffClaude } from '../../../../../lib/oneOffClaude.main.ts';
import type { McpStatusAnswer } from '../McpStatusAnswer.main.ts';

export class ReportedMcpServers {
  // How often claude is asked again while it's still connecting to a server.
  private static readonly POLL_MS = 500;

  // How long claude may name no server, once it has started, before that's its answer:
  // it names each a moment after it starts, as it starts connecting to it.
  private static readonly QUIET_MS = 3000;

  // Asks the claude that cli runs, which was started for this alone, which MCP servers it has
  // until it has finished connecting to them, and resolves with what came of it (see
  // McpStatusAnswer), timing out after ms milliseconds.
  static async read(cli: ClaudeCli, ms: number): Promise<McpStatusAnswer> {
    const { answer, problem } = await OneOffClaude.ask(cli, ReportedMcpServers.ask, ms);
    if (!answer) return problem ? { servers: [], settled: false, problem } : { servers: [], settled: true };
    return { servers: answer, settled: !problem };
  }

  // The servers claude has, once it has finished connecting to them, or as it last named them
  // before it ended, or undefined when it never did.
  private static async ask(claude: ClaudeClient) {
    await claude.initializationResult();
    const startedAt = Date.now();
    // What claude named each time it was asked, the last of which is its answer.
    const named: ClaudeMcpServer[][] = [];
    for (;;) {
      const servers = await claude.mcpServerStatus();
      if (!servers) return named.at(-1);
      named.push(servers);
      const early = servers.length === 0 && Date.now() - startedAt < ReportedMcpServers.QUIET_MS;
      if (!early && !servers.some(({ status }) => status === 'pending')) return servers;
      await sleep(ReportedMcpServers.POLL_MS);
    }
  }
}
