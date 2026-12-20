import { Check, ClockCircle, Infinity as Always, X } from '@mynaui/icons-react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';

// A row: a 14px icon 10px before the card's 12px text, 32px tall and 12px in at the
// sides, getting the 4% tint of what you point at, or reach with the keyboard, which also
// shows the app's grey outline just inside it. Then its colour: near-black for Allow
// once, the answer the card waits on, or the chat's grey for the others, which turns
// near-black with the tint. Kept whole for Tailwind to find.
const ROW =
  'flex h-8 w-full min-w-0 cursor-pointer items-center gap-2.5 px-3 text-left text-small outline-none transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover focus-visible:bg-interactive-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none';
const MAIN = 'text-foreground';
const OTHER = 'text-chat-muted hover:text-foreground focus-visible:text-foreground';

// Every answer to the card as one list, as Claude Code's extension for VS Code lists
// them: Allow once, with a tick in the accent blue, then allowing it for the rest of the
// session (request.sessionAllow), with a clock, and what claude offers to allow from now
// on (request.alwaysAllow), with an infinity sign, and last Deny, with a ✕ and its key,
// Esc, at the right. The hairline runs between the rows and around the list. A click on a
// row answers with it (onAnswer). The extension numbers its rows for keys 1 to 4; these
// have no numbers, as the card doesn't take keys that could arrive meant for the text
// box (see PermissionPrompt).
interface AnswerListProps {
  request: PermissionRequest;
  onAnswer: (decision: PermissionDecision) => void;
}

export function AnswerList({ request, onAnswer }: AnswerListProps) {
  const others: { decision: PermissionDecision; label: string; Icon: typeof ClockCircle }[] = [];
  if (request.sessionAllow) others.push({ decision: 'allow-session', label: request.sessionAllow, Icon: ClockCircle });
  if (request.alwaysAllow) others.push({ decision: 'allow-always', label: request.alwaysAllow, Icon: Always });

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border">
      <button type="button" data-allow="" onClick={() => onAnswer('allow')} className={`${ROW} ${MAIN}`}>
        <Check size={14} aria-hidden="true" className="text-accent-blue" />
        <span className="min-w-0 truncate">Allow once</span>
      </button>
      {others.map((other) => (
        <button
          key={other.decision}
          type="button"
          data-allow=""
          onClick={() => onAnswer(other.decision)}
          className={`${ROW} ${OTHER} border-t border-divider`}
        >
          <other.Icon size={14} aria-hidden="true" />
          <span className="min-w-0 truncate">{other.label}</span>
        </button>
      ))}
      <button type="button" onClick={() => onAnswer('deny')} className={`${ROW} ${OTHER} border-t border-divider`}>
        <X size={14} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">Deny</span>
        <kbd className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted">Esc</kbd>
      </button>
    </div>
  );
}
