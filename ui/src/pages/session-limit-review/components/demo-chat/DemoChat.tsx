import { useEffect, useRef } from 'react';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { TurnStopped } from '@/components/claude-input/components/message-list/components/TurnStopped';
import { UserMessage } from '@/components/claude-input/components/message-list/components/user-message/UserMessage';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import type { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { ChatTextBox } from './components/ChatTextBox';
import { PermissionCard } from './components/PermissionCard';
import { WaitingRow } from './components/WaitingRow';

// The chat of the session that's open in a demo's window, laid out as the app's (see
// ClaudeInput), with its own message bubbles, thinking row and replies. While the session
// waits its turn, a line says why in the thinking row's place (WaitingRow), with the mark
// picked (mark), and leads to the limit where the option has somewhere to go
// (onChangeLimit). While it asks you something, the card that does takes the text box's
// place.
interface DemoChatProps {
  project: DemoProject;
  mark: MarkKind;
  onChangeLimit?: () => void;
}

export function DemoChat({ project, mark, onChangeLimit }: DemoChatProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const { limit } = project.state();
  const { id, command, doing, draft, turns } = project.selected();
  const answers = turns.filter((turn) => turn.reply !== undefined).length;

  // The conversation's end stays in view as it grows.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [id, turns.length, answers, doing]);

  function handleSend(text: string) {
    project.send(id, text);
  }

  function handleDraft(text: string) {
    project.write(id, text);
  }

  function handleStop() {
    project.stop(id);
  }

  function handleAllow() {
    project.allow(id);
  }

  function handleStartNow() {
    project.startNow(id);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        role="log"
        aria-label="Conversation"
        className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-2.5 pb-4">
          {turns.map((turn) => (
            <div key={turn.id} className="flex flex-col gap-2.5">
              <UserMessage text={turn.prompt} at={turn.at} />
              {turn.reply !== undefined && <ReplyMarkdown text={turn.reply} cwd={undefined} />}
              {turn.stopped && <TurnStopped />}
              {turn === turns.at(-1) && doing === 'working' && <ThinkingRow startedAt={turn.startedAt ?? turn.at} />}
              {turn === turns.at(-1) && doing === 'waiting' && limit !== null && (
                <WaitingRow limit={limit} place={project.placeOf(id)} mark={mark} onStartNow={handleStartNow} onChangeLimit={onChangeLimit} />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="px-4 pb-3">
        {doing === 'asking' && command ? (
          <PermissionCard command={command} onAllow={handleAllow} onDeny={handleStop} />
        ) : (
          <ChatTextBox key={id} text={draft} busy={doing !== 'nothing'} onChange={handleDraft} onSend={handleSend} onStop={handleStop} />
        )}
      </div>
    </div>
  );
}
