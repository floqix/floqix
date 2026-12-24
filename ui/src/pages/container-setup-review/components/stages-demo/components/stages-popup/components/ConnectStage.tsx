import { Box, Monitor } from '@mynaui/icons-react';
import { OwnSteps } from '@/pages/container-setup-review/components/OwnSteps';
import type { SetupState } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// Connecting to the container, as a step on a page of its own: that it's up, in 17px
// semibold and 13px grey; this computer and the container, a tile each, with a line between
// them that turns green once the app has reached it; and the steps the app does by itself.
interface ConnectStageProps {
  state: SetupState;
}

export function ConnectStage({ state }: ConnectStageProps) {
  const reached = state.steps.reach === 'done';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <h5 className="text-state-heading text-foreground">Connecting to {SetupWords.nameOf(state)}</h5>
        <p className="text-control text-muted-foreground">The container is up. This takes a moment.</p>
      </div>
      <div aria-hidden="true" className="flex items-center">
        <span className="flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-control text-foreground">
          <Monitor size={16} className="text-muted-foreground" />
          Floqix
        </span>
        <span className={`h-px flex-1 transition-colors duration-200 motion-reduce:transition-none ${reached ? 'bg-success' : 'bg-border'}`} />
        <span className="flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-control text-foreground">
          <Box size={16} className="text-muted-foreground" />
          {SetupWords.nameOf(state)}
        </span>
      </div>
      <OwnSteps state={state} steps={SetupWords.CONNECT_STEPS} label="Connecting" />
    </div>
  );
}
