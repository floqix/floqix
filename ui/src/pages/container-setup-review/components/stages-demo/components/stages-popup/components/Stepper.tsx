import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/components/StepStatusIcon';
import type { SetupState } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

const NAMES = { start: 'Start', connect: 'Connect', 'sign-in': 'Sign in' };

// Where the setup is, across the top of its popup: its three steps in a row, each its
// mark and its name in 13px, the one under way medium-weight near-black and the others
// grey, joined by 1px lines, which turn green as the step before them finishes.
interface StepperProps {
  state: SetupState;
}

export function Stepper({ state }: StepperProps) {
  return (
    <ol aria-label="Steps" className="flex shrink-0 items-center gap-2.5 px-5 pb-4">
      {SetupWords.PARTS.map((part, index) => {
        const current = state.part === part;
        const before = SetupWords.PARTS[index - 1];
        return (
          <li key={part} aria-current={current ? 'step' : undefined} className={`flex items-center gap-2.5 ${index > 0 ? 'flex-1' : ''}`}>
            {before && <span aria-hidden="true" className={`h-px flex-1 transition-colors duration-200 motion-reduce:transition-none ${state.ended[before] === undefined ? 'bg-border' : 'bg-success'}`} />}
            <span className="flex items-center gap-1.5">
              <StepStatusIcon state={SetupWords.part(part, state).mark} />
              <span className={`text-control ${current ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{NAMES[part]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
