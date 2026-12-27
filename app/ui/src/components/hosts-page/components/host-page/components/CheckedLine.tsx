import { Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { AgeWords } from '@/lib/ageWords';
import { LoopAnimation } from '@/lib/loopAnimation';
import { TimeAgo } from '@/lib/timeAgo';

// When a host was last checked (at, a Date.now() time), if the app knows, in 12px grey, which
// moves on by itself as the time passes, and Check again after it (onCheckAgain), as the Skills
// page has it for an MCP server. While it's being checked (checking), the button says so instead,
// after a spinner, and keeps the focus. In very little room, only the button is left.
interface CheckedLineProps {
  at: number | undefined;
  checking: boolean;
  onCheckAgain: () => void;
}

export function CheckedLine({ at, checking, onCheckAgain }: CheckedLineProps) {
  const age = TimeAgo.useAge(at ?? 0);
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  function handleClick() {
    if (!checking) onCheckAgain();
  }

  return (
    <span className="-mr-2.5 flex h-7 items-center text-small text-muted-foreground">
      {at !== undefined && !checking && <span className="@max-2xs:hidden">Checked {AgeWords.inWords(age)}</span>}
      <button type="button" aria-disabled={checking} onClick={handleClick} className={PageButtons.QUIET_SM}>
        {checking && <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />}
        {checking ? 'Checking' : 'Check again'}
      </button>
    </span>
  );
}
