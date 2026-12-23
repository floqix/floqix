import type { ReactNode, Ref } from 'react';
import {
  AddressPortFields,
  type AddressPortProblem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/AddressPortFields';
import type { HostSystem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';
import type { AppKeyResult } from '@/lib/bridge';
import { SetupSnippet } from './components/SetupSnippet';
import { SystemPicker } from './components/SystemPicker';

// What's wrong with what New container was given, once Add container has looked: one of
// the address and the port (AddressPortProblem), or that no system is picked yet.
export type NewHostProblem = AddressPortProblem | { field: 'system'; text: string };

// Setting up the app's container on a new computer, in the Add a container popup's New
// container tab, as three numbered steps on one page, as the user asked: where the app
// reaches it, its address and port (AddressPortFields); the computer's system
// (SystemPicker); and the snippet to run on the computer (SetupSnippet), which lets in
// the app's own key (appKey) with the one-time pairing code (code), and publishes the
// container's SSH server on the port, or on 2222 while the port isn't one. Until a system
// is picked, the last step waits, in grey, with nothing under it. Under the snippet, it
// says to press Add container, which waits for the container and pairs with it. What's
// typed goes to onAddressChange and onPortChange, the system picked to onSystemChange,
// and what's wrong (problem) shows under the step it's about, in red. addressRef is the
// address's field, for the popup to focus.
interface NewHostStepsProps {
  addressRef?: Ref<HTMLInputElement>;
  address: string;
  port: number;
  portText: string;
  system: HostSystem | undefined;
  appKey: AppKeyResult | undefined;
  code: string;
  problem: NewHostProblem | undefined;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
  onSystemChange: (system: HostSystem) => void;
}

export function NewHostSteps({
  addressRef,
  address,
  port,
  portText,
  system,
  appKey,
  code,
  problem,
  onAddressChange,
  onPortChange,
  onSystemChange,
}: NewHostStepsProps) {
  return (
    <ol className="flex flex-col">
      <Step number={1} title="Where the app reaches it">
        <AddressPortFields
          ref={addressRef}
          address={address}
          port={portText}
          problem={problem?.field === 'system' ? undefined : problem}
          onAddressChange={onAddressChange}
          onPortChange={onPortChange}
        />
      </Step>
      <Step number={2} title="Pick the computer's system">
        <SystemPicker value={system} onChange={onSystemChange} />
        {problem?.field === 'system' && <p className="text-small-relaxed text-destructive">{problem.text}</p>}
      </Step>
      <Step number={3} title="Run this on the computer" waiting={!system} last>
        {system && (
          <>
            <SetupSnippet system={system} appKey={appKey} code={code} port={port} />
            <p className="text-small-relaxed text-muted-foreground">Then press Add container: the app waits until the container answers, and connects.</p>
          </>
        )}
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
