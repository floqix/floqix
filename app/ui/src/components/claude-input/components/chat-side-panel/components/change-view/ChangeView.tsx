import { useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { LineCounts } from '@/components/claude-input/components/LineCounts';
import { PermissionButtons } from '@/components/claude-input/components/permission-buttons/PermissionButtons';
import { ProposedDiff } from '@/components/claude-input/components/proposed-diff/ProposedDiff';
import { PanelDiffPlace } from '@/components/claude-input/components/proposed-diff/lib/diff-place/panelDiffPlace';
import { StopKeys } from '@/components/claude-input/lib/stopKeys';
import { PathLine } from '@/components/common/path-line/PathLine';
import type { PermissionRequest } from '@/lib/bridge';
import type { AskedChange } from '@/lib/interfaces/AskedChange';
import { AnswerNote } from './components/AnswerNote';

// Where the tab shows a change (see ProposedDiff).
const IN_PANEL = new PanelDiffPlace();

// The side panel's Changes tab, as the user picked from a design review: all of the change to a
// file that Claude last asked you to allow (asked; see LatestChange), which Open diff on the
// permission prompt opens. Under the panel's title, Changes, with what came of it (see
// AnswerNote), are the file's path (see PathLine) and how many lines the change adds and deletes,
// and then the diff, whose box boxRef gets (see ProposedDiff). It stays there once you've
// answered, until Claude asks about another change, whose diff fades in over 200ms in its place.
//
// Escape or Ctrl+C in it denies the change while it waits for your answer (request, what Claude
// waits on you for), as on the prompt, unless an answer is on its way (answering), and it's the
// tab's alone, so the chat doesn't also stop Claude with it. A diff can have thousands of lines,
// so it's drawn once you first see it (shown), and then stays, scrolled as you left it.
//
// In a window too narrow for the chat and the panel, the tab covers the chat, the permission
// prompt with it (covering), so the tab stands in for the prompt, at its foot: it asks the
// question, with why claude asks, why your last answer couldn't go, if it couldn't (error), and
// the buttons that answer it (see PermissionButtons). There Escape closes the panel, as it does
// on the other tabs (see ClaudeInput), so you can go back to the chat without answering, and
// only Ctrl+C denies.
//
// Its look: the title as the Artifacts tab's (see ArtifactList), 15px semibold over a 12px grey
// line, 16px in and clear of the panel's tabs and button in its top right corner (see
// SidePanelCorner), and the diff under a hairline, as wide as the panel; and at its foot, under
// another hairline, the question in 14px near-black, with the buttons beside it at the right, or
// under it where there's no room.
interface ChangeViewProps {
  asked: AskedChange;
  request: PermissionRequest | undefined;
  answering: boolean;
  error: string | undefined;
  shown: boolean;
  covering: boolean;
  boxRef: RefObject<HTMLDivElement | null>;
  onAnswer: (decision: string) => void;
}

export function ChangeView({ asked, request, answering, error, shown, covering, boxRef, onAnswer }: ChangeViewProps) {
  const footerRef = useRef<HTMLElement>(null);
  const { id, change, state } = asked;
  const waiting = state === 'waiting';
  // The ID of the change whose diff has been drawn.
  const [drawnId, setDrawnId] = useState<string>();
  if (shown && drawnId !== id) setDrawnId(id);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.repeat || !request || !StopKeys.isStopKey(event.nativeEvent)) return;
    if (covering && event.key === 'Escape') return;
    event.preventDefault();
    if (!answering) onAnswer('deny');
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex h-full flex-col">
      <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${SidePanelCorner.CLEAR}`}>
        <div className="flex items-baseline gap-2">
          <h2 className="text-subtitle text-foreground">Changes</h2>
          <AnswerNote state={state} />
        </div>
        <div className="flex h-4 items-baseline gap-2">
          <div className="min-w-0">
            <PathLine path={change.path} />
          </div>
          <LineCounts additions={change.additions} deletions={change.deletions} />
        </div>
      </header>
      {drawnId === id && (
        // transition-none, as with duration-200 alone everything about it that changes does so
        // over 200ms, its visibility too as its tab opens, and what isn't visible yet can't take
        // the focus.
        <div
          key={id}
          className="flex min-h-0 flex-1 animate-in flex-col border-t border-border transition-none duration-200 fade-in-0 motion-reduce:animate-none"
        >
          <ProposedDiff change={change} place={IN_PANEL} waiting={waiting} boxRef={boxRef} />
        </div>
      )}
      {covering && request && (
        <footer ref={footerRef} role="group" aria-label="Permission prompt" className="flex shrink-0 flex-col gap-2 border-t border-border px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <p className="text-label wrap-anywhere text-foreground">{request.question}</p>
              {request.reason && <p className="mt-0.5 text-small-relaxed break-words text-chat-muted">{request.reason}</p>}
            </div>
            <div className="ml-auto">
              <PermissionButtons request={request} answering={answering} escapeDenies={false} menuWithin={footerRef} onAnswer={onAnswer} />
            </div>
          </div>
          {error && (
            <p role="alert" className="text-small text-destructive">
              {error}
            </p>
          )}
        </footer>
      )}
    </div>
  );
}
