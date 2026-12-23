import type { ReactNode } from 'react';
import { Check, Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';

// What Add container says, for where its check is: Add container; a spinner and
// Connecting…; a check and Connected; or Try again.
type AddHostLabel = 'add' | 'connecting' | 'connected' | 'retry';

// The label of the Add a container popup's Add container, which says how its check goes
// (shown), as the user picked in a design review. All four labels sit in one place, unseen
// but the one shown, so the button is always as wide as the widest and doesn't jump as its
// label changes. The one shown fades in over 150ms; the spinner turns in the button's
// light text (LoopAnimation.useSpin), and the check pops in from 60% of its size over
// 200ms, as the sidebar's marks do (StatusMark). Under reduced motion they change at once,
// and the spinner holds still. Screen readers hear only the one shown.
interface AddHostButtonLabelProps {
  shown: AddHostLabel;
}

export function AddHostButtonLabel({ shown }: AddHostButtonLabelProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <span className="grid">
      <Label shown={shown === 'add'}>Add container</Label>
      <Label shown={shown === 'connecting'}>
        {shown === 'connecting' ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        ) : (
          <span className="size-3.5 shrink-0" />
        )}
        Connecting…
      </Label>
      <Label shown={shown === 'connected'}>
        {shown === 'connected' ? (
          <Check
            size={14}
            stroke={2}
            aria-hidden="true"
            className="shrink-0 animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
          />
        ) : (
          <span className="size-3.5 shrink-0" />
        )}
        Connected
      </Label>
      <Label shown={shown === 'retry'}>Try again</Label>
    </span>
  );
}

// One of the labels, in the place they share: seen while shown, and otherwise unseen and
// unheard.
interface LabelProps {
  shown: boolean;
  children: ReactNode;
}

function Label({ shown, children }: LabelProps) {
  return (
    <span
      aria-hidden={!shown}
      className={[
        'col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        shown ? 'opacity-100' : 'opacity-0',
      ].join(' ')}
    >
      {children}
    </span>
  );
}
