import { SidePanelSection } from '@/components/common/SidePanel';
import { StepLine } from '@/components/StepLine';
import { HealthWords, type HealthState } from '../lib/healthWords';
import type { PanelHealthProps } from '../lib/interfaces/PanelHealthProps';
import { CheckedLine } from './CheckedLine';
import { ProblemHelp } from './ProblemHelp';

// What to expect of what's under way, where its line doesn't say it all.
const EXPECT: Partial<Record<HealthState, string>> = {
  'signing-in': "This goes on by itself once you've signed in there.",
  installing: 'This can take a minute.',
};

// The Health section of a host's panel in option B: a line for each check, as Add a host has
// one for each of its steps (StepLine), with what came of it. Under the check that failed is
// what to do about it (ProblemHelp), with Claude Code's own error where it gave one. At the
// end is when the host was checked, and Check again.
export function HealthSection({ host, state, run, onCopy }: PanelHealthProps) {
  const problem = HealthWords.isProblem(state) ? state : undefined;
  const expect = EXPECT[state];

  return (
    <SidePanelSection title="Health">
      <ul className="flex flex-col">
        {HealthWords.checksOf(host, state).map((check) => (
          <li key={check.name}>
            <StepLine state={check.state} title={check.name} detail={check.detail}>
              {check.state === 'running' && expect && <p className="pb-1.5 text-small-relaxed text-muted-foreground">{expect}</p>}
              {problem && (check.state === 'needs' || check.state === 'failed') && (
                <div className="pb-1.5">
                  <ProblemHelp host={host} state={state} run={run} onCopy={onCopy} error={HealthWords.errorOf(problem)} />
                </div>
              )}
            </StepLine>
          </li>
        ))}
      </ul>
      <CheckedLine checked={run.checked()} rechecking={run.isRechecking()} onCheckAgain={run.canCheck() ? run.checkAgain : undefined} />
    </SidePanelSection>
  );
}
