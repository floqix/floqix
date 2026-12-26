import { useMemo, type RefObject } from 'react';
import { PanelRight } from '@mynaui/icons-react';
import { MessageList } from '@/components/claude-input/components/message-list/MessageList';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { DemoDiff } from '@/pages/permission-diff-review/components/DemoDiff';
import { DemoPrompt } from '@/pages/permission-diff-review/components/DemoPrompt';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import type { DemoSession } from '@/pages/side-panel-diff-review/lib/demo-session/demoSession';
import { DemoTextBox } from './DemoTextBox';

// The chat of a demo's session: the app's own conversation (see MessageList), and under it the
// permission prompt you picked, with its six lines and Open diff, which openerRef gets, or the text
// box while Claude doesn't wait for your answer. While the diff is in view, the prompt leaves its
// own out. Something may cover the chat (covered), which is then out of reach.
//
// The first prompt leaves the focus where it is, as the page has just opened. Each after it takes
// the focus, as in the app.
interface DemoChatProps {
  session: DemoSession;
  covered: boolean;
  openerRef: RefObject<HTMLButtonElement | null>;
  onAnswer: (answer: Answer) => void;
  onStop: () => void;
  onDiffToggle: () => void;
}

export function DemoChat({ session, covered, openerRef, onAnswer, onStop, onDiffToggle }: DemoChatProps) {
  const { run } = session.now;
  const messages = useMemo(() => run.messages(), [run]);
  const steps = useMemo(() => run.steps(), [run]);
  const workingSince = run.workingSince();
  const change = run.latestChange();
  const showsDiff = session.showsDiff();

  function handleDiffToggle() {
    onDiffToggle();
  }

  return (
    <div inert={covered} className="flex min-h-0 min-w-0 flex-1 flex-col pr-11 pl-4">
      <MessageList messages={messages} workingSince={workingSince} steps={workingSince === null ? undefined : steps} cwd={undefined} />
      <div className="centre-column pb-3">
        {run.phase === 'asking' ? (
          <DemoPrompt
            key={change.path}
            sample={change}
            takesFocus={run.answers.length > 0}
            onAnswer={onAnswer}
            aside={
              <button ref={openerRef} type="button" aria-expanded={showsDiff} onClick={handleDiffToggle} className={PageButtons.QUIET_SM}>
                <PanelRight size={14} aria-hidden="true" />
                {showsDiff ? 'Close diff' : 'Open diff'}
              </button>
            }
          >
            {!showsDiff && <DemoDiff sample={change} size="compact" />}
          </DemoPrompt>
        ) : (
          <DemoTextBox working={run.phase === 'working'} onStop={onStop} />
        )}
      </div>
    </div>
  );
}
