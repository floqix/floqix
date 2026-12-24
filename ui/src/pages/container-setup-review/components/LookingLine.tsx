import type { SetupState } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { BusyLine } from '@/pages/container-setup-review/components/BusyLine';

// Under the command, that the app is already looking for the container (state), so
// nothing needs pressing once the command has run; and once it has waited long, what to
// check meanwhile, while it goes on trying.
interface LookingLineProps {
  state: SetupState;
}

export function LookingLine({ state }: LookingLineProps) {
  return (
    <BusyLine>
      <p>{SetupWords.looking(state)}</p>
      {state.overdue && (
        <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4 text-foreground">
          {SetupWords.checks(state).map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ul>
      )}
    </BusyLine>
  );
}
