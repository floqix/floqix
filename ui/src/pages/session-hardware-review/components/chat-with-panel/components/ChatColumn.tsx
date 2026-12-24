import { useState } from 'react';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { AgentsPill } from '@/components/claude-input/components/text-box/components/AgentsPill';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import type { SessionName } from '@/pages/session-hardware-review/lib/session-simulation/sessionScripts';

// What each simulated session's chat says: your message, and Claude's reply to it so far.
const WORDS: Record<SessionName, { prompt: string; reply: string }> = {
  quiet: {
    prompt: 'Uploads should pick up where they stopped after the connection drops.',
    reply: 'They do now: an upload keeps its place and goes on from there once the connection is back. Every test passes, and so does the type check.',
  },
  busy: {
    prompt: 'Uploads should pick up where they stopped after the connection drops.',
    reply: 'I’ve given parts of this to agents: one runs the whole test suite, one fixes the type errors, and one reads how uploads retry.',
  },
  many: {
    prompt: 'Move every package to the new API.',
    reply: 'There are 14 packages, and none depends on another, so I’ve started an agent for each. Each runs its package’s tests as it goes.',
  },
};

// The chat beside the side panel in a demo, still but for its working row: your message,
// Claude's reply to it, and, while its subagents work, the row that says so; then the text
// box, with the pill that counts the agents at work, from the simulated session's parts
// (parts), as the chat has it. Drawn with the chat's own text styles, bubble and working
// row (see UserMessage and ThinkingRow), 32px in. session says which session it is.
interface ChatColumnProps {
  session: SessionName;
  parts: readonly SessionPart[];
}

export function ChatColumn({ session, parts }: ChatColumnProps) {
  // When the row says Claude started, 6 minutes before the demo opened.
  const [startedAt] = useState(() => Date.now() - 6 * 60_000);
  const working = parts.filter((part) => part.kind === 'subagent' && part.state === 'working').length;
  const { prompt, reply } = WORDS[session];

  function ignore() {}

  return (
    <div className="flex min-w-0 flex-1 flex-col select-none">
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-8 pt-12 pb-4">
        <div className="flex flex-col items-end">
          <div className="max-w-[min(78%,560px)] rounded-[10px] bg-secondary px-3 py-2.5 text-reply text-foreground">
            <p>{prompt}</p>
          </div>
        </div>
        <p className="text-reply text-foreground">{reply}</p>
        {working > 0 ? <ThinkingRow startedAt={startedAt} stepText={`Waiting for ${working} agents`} /> : null}
      </div>
      <div className="px-4 pb-4">
        <div className="rounded-2xl border bg-card">
          <p className="mx-3 mt-3 px-4 py-2 text-prompt text-muted-foreground">Reply to Claude…</p>
          <div className="flex items-center justify-end gap-1.5 px-3 pb-3">
            <AgentsPill agents={working > 0 ? { working, state: 'running' } : undefined} onOpen={ignore} />
            <span className="text-small text-muted-foreground">Opus 5.6</span>
          </div>
        </div>
      </div>
    </div>
  );
}
