import { CheckCircle } from '@mynaui/icons-react';
import type { SetupState } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// That the container is ready, shown for a moment before the popup goes on to a project in
// it: a green check that pops in over what's done, in 17px semibold and 13px grey.
interface ReadyStageProps {
  state: SetupState;
}

export function ReadyStage({ state }: ReadyStageProps) {
  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-3 pb-6 text-center">
      <CheckCircle size={32} aria-hidden="true" className="animate-in text-success duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 zoom-in-60 motion-reduce:animate-none" />
      <div className="flex flex-col gap-0.5">
        <h5 className="text-state-heading text-foreground">{SetupWords.nameOf(state)} is ready</h5>
        <p className="text-control text-muted-foreground">{SetupWords.signedIn()}</p>
      </div>
    </div>
  );
}
