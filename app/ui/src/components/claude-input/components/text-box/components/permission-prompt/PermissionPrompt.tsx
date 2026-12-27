import { useEffect, useRef, type KeyboardEvent } from 'react';
import { PanelRight } from '@mynaui/icons-react';
import { LineCounts } from '@/components/claude-input/components/LineCounts';
import { PermissionButtons } from '@/components/claude-input/components/permission-buttons/PermissionButtons';
import { ProposedDiff } from '@/components/claude-input/components/proposed-diff/ProposedDiff';
import { PromptDiffPlace } from '@/components/claude-input/components/proposed-diff/lib/diff-place/promptDiffPlace';
import { StopKeys } from '@/components/claude-input/lib/stopKeys';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { PermissionRequest } from '@/lib/bridge';
import { PermissionPromptFocus } from '../../lib/permissionPromptFocus';

// Where the prompt shows a change (see ProposedDiff).
const IN_PROMPT = new PromptDiffPlace();

// What Claude waits on you to allow or deny before it goes on (request; see
// PermissionRequest in src/lib/bridge.ts), shown in the text box's place.
// more says how many more wait behind it, each shown once this one is answered.
//
// It asks the question, with why claude asks under it when claude says, such as an ask
// rule in the project's settings. Then what it's about: for a change to a file, how many
// lines it adds and deletes, after the question, and what changes, line by line (see
// ProposedDiff); or else the command, path or input, in a small grey well that scrolls past
// eight lines. Under them, at the right, are the buttons that answer it (see
// PermissionButtons).
//
// Six lines of a change show at once, so at the left of those buttons is Open diff, as the
// user picked from a design review, which opens all of it in the side panel's Changes tab
// (onDiffToggle; see ChangeView). While it's in view there (diffOpen), the prompt leaves its
// own out, and the button closes it. A change that has no lines to show, as one that changes
// nothing, has no such button.
//
// Deny tells claude no, which stops Claude there, as No does in Claude Code; Escape or
// Ctrl+C anywhere on the prompt does the same (see StopKeys.isStopKey), and Escape's key
// shows on the button. Not one that's still held down (repeat), as after an Escape that
// closed the diff over the chat, which leaves the focus here. Allow once, or a row of its
// menu, lets the call go ahead.
// Whichever you pick goes to onAnswer. Until claude has it (answering), the prompt stays, and
// takes no other answer; it goes then, or once the answer waits for the session's turn to run
// (see giveAnswer in ClaudeInput.tsx). If it couldn't go, such as when claude has stopped
// waiting, the reason (error) shows in red over the buttons.
//
// Its look: the box is the text box's own white box, with the prompt's text 16px in from
// its sides and 14px from its top and bottom; the question in near-black 14px text; the
// well's text in grey 12px mono; and the buttons 8px under what's above them, Open diff a
// quiet one, with the side panel's icon, on a line of its own where they don't fit beside
// each other. The prompt takes the focus as it comes, unless something else has it, so Escape
// and Ctrl+C reach it.
interface PermissionPromptProps {
  request: PermissionRequest;
  more: number;
  answering: boolean;
  error: string | undefined;
  diffOpen: boolean;
  onDiffToggle: () => void;
  onAnswer: (decision: string) => void;
}

export function PermissionPrompt({ request, more, answering, error, diffOpen, onDiffToggle, onAnswer }: PermissionPromptProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { question, reason, change, subject } = request;
  const hasDiff = change !== undefined && change.patch !== '';

  // The prompt takes the focus as it comes, unless something else has it (see
  // PermissionPromptFocus).
  useEffect(() => {
    if (PermissionPromptFocus.isFreeForCard()) cardRef.current?.focus();
  }, []);

  // Escape or Ctrl+C denies, and is the prompt's alone, so the chat doesn't also stop Claude
  // with it.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.repeat || !StopKeys.isStopKey(event.nativeEvent)) return;
    event.preventDefault();
    if (!answering) onAnswer('deny');
  }

  function handleDiffToggle() {
    onDiffToggle();
  }

  return (
    <div
      ref={cardRef}
      role="group"
      aria-label="Permission prompt"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="rounded-2xl border bg-card px-4 py-3.5 outline-none"
    >
      <div className="flex flex-wrap items-baseline gap-x-2">
        <p className="min-w-0 text-label wrap-anywhere text-foreground">{question}</p>
        {change && <LineCounts additions={change.additions} deletions={change.deletions} />}
      </div>
      {reason && <p className="mt-0.5 text-small-relaxed break-words text-chat-muted">{reason}</p>}
      {change && !(hasDiff && diffOpen) && (
        <div className="mt-2">
          <ProposedDiff change={change} place={IN_PROMPT} waiting />
        </div>
      )}
      {!change && subject && (
        <pre className="mt-2 max-h-32 overflow-auto rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code break-words whitespace-pre-wrap text-chat-muted [scrollbar-width:none]">
          {subject}
        </pre>
      )}
      {error && (
        <p role="alert" className="mt-2 text-small text-destructive">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        {(hasDiff || more > 0) && (
          <div className="mr-auto flex items-center gap-1.5">
            {hasDiff && (
              <button type="button" aria-expanded={diffOpen} onClick={handleDiffToggle} className={PageButtons.QUIET_SM}>
                <PanelRight size={14} aria-hidden="true" />
                {diffOpen ? 'Close diff' : 'Open diff'}
              </button>
            )}
            {more > 0 && <span className="text-caption tabular-nums text-chat-muted">{more} more waiting</span>}
          </div>
        )}
        <PermissionButtons request={request} answering={answering} escapeDenies menuWithin={cardRef} onAnswer={onAnswer} />
      </div>
    </div>
  );
}
