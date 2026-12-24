import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AccessLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/accessLine';
import { ConnectionDetails, type ConnectionProblem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionDetails';
import { HostSetupRuns } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupRuns';
import { HostSetupStatus } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupStatus';
import type { HostSetupRun } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/HostSetupRun';
import type { LinuxHost } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/LinuxHost';
import type { SetupStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import type { Host } from '@/lib/bridge';
import { ConnectionFields } from './components/ConnectionFields';
import { HostCommand } from './components/HostCommand';
import { SetupChapters } from './components/setup-chapters/SetupChapters';

// The scrolling part of the step, over its buttons, as Add a container's: a thin
// scrollbar when it's taller than the popup has room for. Kept whole for Tailwind to find.
const BODY = 'min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// What useSyncExternalStore follows before Connect, when there's no setup to follow.
const NO_STEPS: readonly SetupStep[] = [];
function noSteps() {
  return NO_STEPS;
}
function noSubscription() {
  return () => {};
}

// Add a host, a step of the New project popup that adds a Linux computer as a host and
// sets it up, as the user picked in a design review (see CLAUDE.md beside it). First,
// two numbered steps, as Add a container's New container has: where the app reaches the
// computer (ConnectionFields), and the line to run there (AccessLine), which lets the
// app in. Connect checks the fields and starts the setup (HostSetupRuns), and the step
// then shows it in three chapters (SetupChapters), with the line beside the buttons
// saying where it is, which a screen reader hears.
//
// The host is added (onAdd), as the app keeps hosts, named by its address, with the user
// Claude runs as there and its SSH port, as soon as the app has reached it and checked
// it's the computer the line ran on, so it stays added whatever comes after. A step that
// fails can be fixed with Claude (onFixWithClaude), which works on it from this computer,
// once there's somewhere for it to go; until then the step offers Try again alone. Stop,
// while it runs, or Back, once a step has failed, goes back to the fields, as they were.
// Once it's ready, New project on the host goes on to a project there (onContinue), and
// takes the focus. Back, before Connect, goes back a step (onBack).
interface AddLinuxHostStepProps {
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'linux'>) => void;
  onFixWithClaude?: (host: LinuxHost, step: SetupStep) => void;
  onContinue: () => void;
}

export function AddLinuxHostStep({ addressRef, onBack, onAdd, onFixWithClaude, onContinue }: AddLinuxHostStepProps) {
  const appKey = AppKey.useAppKey();
  // The pairing code of the line, made once for each time the step opens.
  const [code] = useState(AccessLine.newCode);
  const [address, setAddress] = useState('');
  const [user, setUser] = useState('');
  const [port, setPort] = useState('22');
  const [problem, setProblem] = useState<ConnectionProblem | undefined>(undefined);
  // The setup under way, from Connect until Stop or Back.
  const [setup, setSetup] = useState<{ host: LinuxHost; run: HostSetupRun } | null>(null);
  const steps = useSyncExternalStore(setup ? setup.run.subscribe : noSubscription, setup ? setup.run.steps : noSteps);
  // The setup whose host has been added, so it's added once.
  const added = useRef<HostSetupRun | null>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const line = appKey?.key === undefined ? undefined : AccessLine.of(appKey.key, code);
  const ready = setup !== null && HostSetupStatus.isReady(steps);
  const failed = setup !== null && HostSetupStatus.failed(steps) !== null;
  const lineFor = address.trim() || 'the computer';

  // The host is in once the app has reached it and checked it's the computer the line
  // ran on.
  useEffect(() => {
    if (!setup || added.current === setup.run) return;
    if (steps.some((step) => step.id === 'verify' && step.state === 'done')) {
      added.current = setup.run;
      const { address, user, port } = setup.host;
      onAdd({ name: address, address, linux: { user, port } });
    }
  }, [setup, steps, onAdd]);

  useEffect(() => {
    if (ready) continueRef.current?.focus();
  }, [ready]);

  // A setup under way stops when the step goes, or goes back to the fields.
  useEffect(() => () => setup?.run.stop(), [setup]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (setup) return;
    const checked = ConnectionDetails.check(address, user, port);
    if ('problem' in checked) {
      setProblem(checked.problem);
      return;
    }
    setProblem(undefined);
    setSetup({ host: checked.host, run: HostSetupRuns.start(checked.host) });
  }

  function handleStop() {
    setSetup(null);
  }

  function handleRetry() {
    setup?.run.retry();
  }

  function handleFixWithClaude(step: SetupStep) {
    if (setup) onFixWithClaude?.(setup.host, step);
  }

  function handleContinue() {
    onContinue();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div className={BODY}>
        {setup ? (
          <SetupChapters
            steps={steps}
            host={setup.host}
            line={line}
            onRetry={handleRetry}
            onFixWithClaude={onFixWithClaude ? handleFixWithClaude : undefined}
          />
        ) : (
          <ol className="flex flex-col">
            <NumberedStep number={1} title="Where the app reaches it">
              <ConnectionFields
                ref={addressRef}
                address={address}
                user={user}
                port={port}
                problem={problem}
                onAddressChange={setAddress}
                onUserChange={setUser}
                onPortChange={setPort}
              />
            </NumberedStep>
            <NumberedStep number={2} title={`Run this on ${lineFor}`} last>
              {appKey?.error !== undefined && <p className="text-small-relaxed text-destructive">{appKey.error}</p>}
              {line !== undefined && <HostCommand command={line} computer={lineFor} copyLabel="Copy the line" />}
              <p className="text-small-relaxed text-muted-foreground">It lets this app in over SSH, and changes nothing else. Then press Connect.</p>
            </NumberedStep>
          </ol>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
        <p role="status" className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">
          {setup && HostSetupStatus.line(steps, setup.host)}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {!setup && (
            <>
              <button type="button" onClick={onBack} className={DIALOG_BUTTONS.secondary}>
                Back
              </button>
              <button type="submit" className={DIALOG_BUTTONS.primary}>
                Connect
              </button>
            </>
          )}
          {setup && !ready && (
            <button type="button" onClick={handleStop} className={DIALOG_BUTTONS.secondary}>
              {failed ? 'Back' : 'Stop'}
            </button>
          )}
          {setup && ready && (
            <button ref={continueRef} type="button" onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
              New project on {setup.host.address}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

// One of the step's numbered steps, as Add a container's New container numbers its own:
// a 20px near-black badge with its number, with a 1px line down to the next one, beside
// its title in 13px semibold, and under that what it holds.
interface NumberedStepProps {
  number: number;
  title: string;
  last?: boolean;
  children: ReactNode;
}

function NumberedStep({ number, title, last = false, children }: NumberedStepProps) {
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col items-center">
        <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-caption font-semibold text-primary-foreground tabular-nums">
          {number}
        </span>
        {!last && <span className="my-1 w-px flex-1 bg-border" />}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${last ? '' : 'pb-5'}`}>
        <h3 className="text-control font-semibold text-foreground">
          <span className="sr-only">Step {number}: </span>
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}
