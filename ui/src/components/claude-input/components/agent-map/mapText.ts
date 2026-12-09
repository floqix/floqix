// The words and figures the chat's map of its subagents gives (see AgentMap), in the
// forms the Claude Code extension for VS Code gives them, as the user asked: a subagent's
// name, how long it has worked, and how many tokens it and the conversation have used.
// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import type { ContextReading } from '../../../../lib/bridge.ts';
import type { Subagent } from '../../lib/interfaces/Subagent.ts';

export class MapText {
  // A subagent's name: the description Claude gave it.
  static agentName(subagent: Subagent) {
    const description = subagent.call.input?.description;
    return typeof description === 'string' && description.trim() ? description.trim() : 'Agent';
  }

  // A time in words: "4s" under a minute, and "5m 0s" from one on.
  static duration(ms: number) {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  }

  // A count of tokens, short: "512", "24.0k", "1.2M".
  static tokenCount(tokens: number) {
    if (tokens >= 1e6) return `${(tokens / 1e6).toFixed(1)}M`;
    if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
    return String(tokens);
  }

  // A subagent's figures, under its name in the map and on its card: how long it has
  // worked and the tokens it has used, such as "4s · 24.0k tokens", or whichever is
  // known, or nothing.
  static agentFigures(subagent: Subagent, now: number) {
    const time = MapText.workedFor(subagent, now);
    const tokens = subagent.call.agent?.tokens;
    return [time === undefined ? undefined : MapText.duration(time), tokens ? `${MapText.tokenCount(tokens)} tokens` : undefined]
      .filter((figure) => figure !== undefined)
      .join(' · ');
  }

  // How full the conversation's context window is, as the map says it at its root, such
  // as "20.0k tokens in context", or nothing before Claude's first answer says.
  static contextText(context: ContextReading | undefined) {
    return context ? `${MapText.tokenCount(context.used)} tokens in context` : '';
  }

  // How long a subagent has worked, as of now (a Date.now() time), in ms: from its start
  // to now while it works, or to its end once it has ended. Undefined when that isn't
  // known, as for a subagent the app saved before it kept the times, or when the subagent
  // ended within a second.
  private static workedFor(subagent: Subagent, now: number) {
    const agent = subagent.call.agent;
    if (!agent) return undefined;
    if (subagent.state === 'working') return now - agent.startedAt;
    const ms = agent.endedAt === undefined ? undefined : agent.endedAt - agent.startedAt;
    return ms === undefined || ms < 1000 ? undefined : ms;
  }
}
