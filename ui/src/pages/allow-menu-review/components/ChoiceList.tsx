import { ClockCircle, Infinity as Always } from '@mynaui/icons-react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';

// How long a click on a row is ignored after the list opens, in ms, so the second click
// of a quick double click on the chevron can't land on a row that opened under it, as a
// browser ignores clicks on its permission prompts for a moment after they appear.
const GUARD_MS = 400;

// A row: a 14px icon 10px before the card's 12px text, both in the chat's grey, 32px tall
// and 12px in at the sides, turning near-black with the 4% tint of what you point at, or
// reach with the keyboard, which also shows the app's grey outline just inside it. Kept
// whole for Tailwind to find.
const ROW =
  'flex h-8 w-full min-w-0 cursor-pointer items-center gap-2.5 px-3 text-left text-small text-chat-muted outline-none transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none';

// The other ways to allow the call, as a list in the card itself rather than a menu:
// allowing it for the rest of the session (request.sessionAllow), with a clock, then
// what claude offers to allow from now on (request.alwaysAllow), with an infinity sign,
// each a row, with the hairline between them and around the list. A click on a row
// answers with it (onAnswer), unless it comes too soon after the list opened (opened, as
// performance.now() gave it; see GUARD_MS).
interface ChoiceListProps {
  request: PermissionRequest;
  opened?: number;
  onAnswer: (decision: PermissionDecision) => void;
}

export function ChoiceList({ request, opened, onAnswer }: ChoiceListProps) {
  const choices: { decision: PermissionDecision; label: string; Icon: typeof ClockCircle }[] = [];
  if (request.sessionAllow) choices.push({ decision: 'allow-session', label: request.sessionAllow, Icon: ClockCircle });
  if (request.alwaysAllow) choices.push({ decision: 'allow-always', label: request.alwaysAllow, Icon: Always });

  function choose(decision: PermissionDecision) {
    if (opened !== undefined && performance.now() - opened < GUARD_MS) return;
    onAnswer(decision);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border">
      {choices.map((choice, index) => (
        <button
          key={choice.decision}
          type="button"
          data-allow=""
          onClick={() => choose(choice.decision)}
          className={`${ROW} ${index > 0 ? 'border-t border-divider' : ''}`}
        >
          <choice.Icon size={14} aria-hidden="true" />
          <span className="min-w-0 truncate">{choice.label}</span>
        </button>
      ))}
    </div>
  );
}
