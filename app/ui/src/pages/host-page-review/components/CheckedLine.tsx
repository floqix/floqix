import { Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { LoopAnimation } from '@/lib/loopAnimation';

// When a host was last checked (checked, such as "2m ago"), in 12px grey, and Check again
// after it (onCheckAgain), as the Skills page has it for an MCP server. While it's being
// checked (checking), it says so in their place, after a spinner, in a line as tall. In very
// little room, only Check again is left.
interface CheckedLineProps {
  checked: string;
  checking: boolean;
  onCheckAgain: () => void;
}

export function CheckedLine({ checked, checking, onCheckAgain }: CheckedLineProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  function handleClick() {
    onCheckAgain();
  }

  if (checking) {
    return (
      <span className="flex h-7 items-center gap-1.5 text-small text-muted-foreground">
        <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        Checking
      </span>
    );
  }
  return (
    <span className="-mr-2.5 flex h-7 items-center text-small text-muted-foreground">
      <span className="@max-2xs:hidden">Checked {checked}</span>
      <button type="button" onClick={handleClick} className={PageButtons.QUIET_SM}>
        Check again
      </button>
    </span>
  );
}
