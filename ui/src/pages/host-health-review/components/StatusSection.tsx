import { SidePanelSection } from '@/components/common/SidePanel';
import type { PanelHealthProps } from '../lib/interfaces/PanelHealthProps';
import { DemoStatusCell } from './DemoStatusCell';
import { ProblemHelp } from './ProblemHelp';

// The Status section of a host's panel in options A and C, as the panel has it now: the
// status the Status column has (state), and under it what's wrong and what to do about it.
export function StatusSection({ host, state, run, onCopy }: PanelHealthProps) {
  return (
    <SidePanelSection title="Status">
      <div className="flex flex-col gap-2">
        <DemoStatusCell name={host.name} state={state} />
        <ProblemHelp host={host} state={state} run={run} onCopy={onCopy} />
      </div>
    </SidePanelSection>
  );
}
