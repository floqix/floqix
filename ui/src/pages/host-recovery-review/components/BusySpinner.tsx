import { Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';

// What a host's row has in place of its button while the app is doing something there, as the
// status beside it says: a grey 14px spinner in the button's 24px.
export function BusySpinner() {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center text-muted-foreground">
      <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} />
    </span>
  );
}
