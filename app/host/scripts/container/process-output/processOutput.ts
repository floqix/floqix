// What a process on the host server printed and opened, read from its events, for the
// image's check (check.ts, in the folder above).
import type { ProcessEvent } from '../../../src/protocol/interfaces/ProcessEvent.ts';
import { Protocol } from '../../../src/protocol/protocol.ts';
import type { ClaudeMessage } from './ClaudeMessage.ts';

export class ProcessOutput {
  // What it printed to stdout, as text.
  static stdoutOf(events: ProcessEvent[]) {
    return events.map((event) => (Protocol.isOutput(event) && event.type === 'stdout' ? event.data : '')).join('');
  }

  // What it printed to stderr, as text.
  static stderrOf(events: ProcessEvent[]) {
    return events.map((event) => (Protocol.isOutput(event) && event.type === 'stderr' ? event.data : '')).join('');
  }

  // What it printed to stdout, as the lines of JSON claude prints in stream-json.
  static messages(events: ProcessEvent[]): ClaudeMessage[] {
    return ProcessOutput.stdoutOf(events)
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        try {
          // Checked field by field where it's read.
          return JSON.parse(line) as ClaudeMessage;
        } catch {
          return {};
        }
      });
  }

  // The names of the slash commands claude has, its skills among them, which it answers
  // initialize with.
  static commands(events: ProcessEvent[]) {
    return ProcessOutput.messages(events).flatMap((message) => (message.response?.response?.commands ?? []).flatMap((command) => command.name ?? []));
  }

  // The names of the MCP servers claude has, which it answers mcp_status with.
  static mcpServers(events: ProcessEvent[]) {
    return ProcessOutput.messages(events).flatMap((message) => (message.response?.response?.mcpServers ?? []).flatMap((server) => server.name ?? []));
  }

  // The states claude said its session was in, in order.
  static states(events: ProcessEvent[]) {
    return ProcessOutput.messages(events).flatMap((message) => (message.subtype === 'session_state_changed' ? [message.state] : []));
  }

  // The pages it opened in a browser, which the app is to open.
  static pages(events: ProcessEvent[]) {
    return events.filter(Protocol.isLink).map((event) => event.url);
  }
}
