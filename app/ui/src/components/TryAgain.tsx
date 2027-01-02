import { useEffect, useRef } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// What to do about what keeps setting a host up from going on (fix), in 12px grey, when
// there's anything to say, and under it Try again, which starts over (onRetry). Try again
// takes the focus as it comes, as it's the way on, unless what failed may be what you're still
// typing (keepsFocus), and the focus is in a field, which then keeps it.
interface TryAgainProps {
  fix: string;
  keepsFocus?: boolean;
  onRetry: () => void;
}

export function TryAgain({ fix, keepsFocus = false, onRetry }: TryAgainProps) {
  const retryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const typing = document.activeElement instanceof HTMLInputElement;
    if (!keepsFocus || !typing) retryRef.current?.focus();
  }, []);

  function handleClick() {
    onRetry();
  }

  return (
    <>
      {fix && <p className="text-small-relaxed text-muted-foreground [overflow-wrap:anywhere]">{fix}</p>}
      <div className="pb-1">
        <button ref={retryRef} type="button" onClick={handleClick} className={DIALOG_BUTTONS_SMALL.primary}>
          Try again
        </button>
      </div>
    </>
  );
}
