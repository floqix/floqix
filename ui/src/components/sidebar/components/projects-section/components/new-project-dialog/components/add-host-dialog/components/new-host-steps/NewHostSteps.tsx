import type { ReactNode } from 'react';
import { HostAddressField } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/HostAddressField';
import type { HostSystem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';
import type { AppKeyResult } from '@/lib/bridge';
import { SetupSnippet } from './components/SetupSnippet';
import { SystemPicker } from './components/SystemPicker';

// Setting up a new host, in the Add a host popup's New host tab, as three numbered steps
// on one page: pick the computer's system (SystemPicker), paste the snippet for it there
// (SetupSnippet), which lets in the app's own key (appKey), and paste back the line it
// printed (HostAddressField). Until a system is picked, the second step waits, in grey, with
// nothing under it; the third takes the line at any time, for whoever has it already. The
// system picked goes to onSystemChange, and what's typed to onAddressChange.
interface NewHostStepsProps {
  system: HostSystem | undefined;
  appKey: AppKeyResult | undefined;
  address: string;
  problem: string | undefined;
  onSystemChange: (system: HostSystem) => void;
  onAddressChange: (address: string) => void;
}

export function NewHostSteps({ system, appKey, address, problem, onSystemChange, onAddressChange }: NewHostStepsProps) {
  return (
    <ol className="flex flex-col">
      <Step number={1} title="Pick its system">
        <SystemPicker value={system} onChange={onSystemChange} />
      </Step>
      <Step number={2} title="Start the container on it" waiting={!system}>
        {system && <SetupSnippet system={system} appKey={appKey} />}
      </Step>
      <Step number={3} title="Paste the line it printed" last>
        <HostAddressField value={address} hint="The snippet prints it at its end." problem={problem} underStep onChange={onAddressChange} />
      </Step>
    </ol>
  );
}

// A step: its number in a 20px circle, near-black, or outlined in grey while it waits,
// with its title beside it in 13px semibold, near-black or grey, and what it asks
// (children) under the title, 8px down. A 1px grey line runs down from the circle to the
// next step's, 20px below, but for the last.
interface StepProps {
  number: number;
  title: string;
  waiting?: boolean;
  last?: boolean;
  children: ReactNode;
}

function Step({ number, title, waiting = false, last = false, children }: StepProps) {
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col items-center">
        <span
          aria-hidden="true"
          className={[
            'grid size-5 shrink-0 place-items-center rounded-full text-caption font-semibold tabular-nums',
            waiting ? 'border border-border text-muted-foreground' : 'bg-primary text-primary-foreground',
          ].join(' ')}
        >
          {number}
        </span>
        {!last && <span className="my-1 w-px flex-1 bg-border" />}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${last ? '' : 'pb-5'}`}>
        <h3 className={`text-control font-semibold ${waiting ? 'text-muted-foreground' : 'text-foreground'}`}>
          <span className="sr-only">Step {number}: </span>
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}
