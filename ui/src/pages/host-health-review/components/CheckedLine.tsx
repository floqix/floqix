import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';

// When a host was last checked (checked, such as "just now"), in 12px grey, and Check again
// after it, which checks it at once (onCheckAgain), unless something is under way there.
// While it's being checked (rechecking), it says so, after a spinner.
interface CheckedLineProps {
  checked: string;
  rechecking: boolean;
  onCheckAgain?: () => void;
}

export function CheckedLine({ checked, rechecking, onCheckAgain }: CheckedLineProps) {
  function handleClick() {
    onCheckAgain?.();
  }

  if (rechecking) return <BusyLine>Checking again</BusyLine>;
  return (
    <p className="text-small-relaxed text-muted-foreground">
      Checked {checked}
      {onCheckAgain && (
        <>
          {' · '}
          <button
            type="button"
            onClick={handleClick}
            className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
          >
            Check again
          </button>
        </>
      )}
    </p>
  );
}
