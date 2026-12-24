import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AccessCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/accessCommand';
import { ConnectionDetails, type ConnectionProblem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionDetails';
import { HostSetupRun } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupRun';
import { HostSetupStatus } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupStatus';
import type { LinuxHost } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/LinuxHost';
import type { SetupStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import type { Host } from '@/lib/bridge';
import { ConnectionFields } from './components/ConnectionFields';
import { HostCommand } from './components/HostCommand';
import { SetupChapters } from './components/setup-chapters/SetupChapters';

// The scrolling part of the step, over its buttons, as Add a container's: a thin
// scrollbar when it's taller than the dialog has room for. Kept whole for Tailwind to find.
const BODY = 'min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// What useSyncExternalStore follows before Connect, when there's no setup to follow.
const NO_STEPS: readonly SetupStep[] = [];
function noSteps() {
  return NO_STEPS;
}
function noSubscription() {
  return () => {};
}

// Add a host, a step of the New project dialog that adds a Linux host and sets it up over
// SSH, as the user picked in a design review (see CLAUDE.md beside it). First, two numbered
// steps, as Add a container's New container has: the host's address (ConnectionFields), and
// the command to run there (AccessCommand), which authorizes the app to run commands as the
// user who runs it. Connect checks the fields and starts the setup (HostSetupRun), and the
// step then shows it in three chapters (SetupChapters), with the line beside the buttons
// saying where it is, which a screen reader hears.
//
// The host is added (onAdd), as the app keeps hosts, named by its address, with how the app
// reaches it, the user Claude runs as there and its SSH port, as soon as the app can run
// Claude there, so it stays added whatever comes after. A step that fails can be fixed with
// Claude (onFixWithClaude), which works on it from the local machine, once there's somewhere
// for it to go; until then the step offers Try again alone. Stop, while it runs, or Back,
// once a step has failed, goes back to the fields, as they were. Once it's ready, New project
// on the host goes on to a project there (onContinue), and takes the focus. Back, before
// Connect, goes back a step (onBack).
interface AddLinuxHostStepProps {
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) => void;
  onFixWithClaude?: (host: LinuxHost, step: SetupStep) => void;
  onContinue: () => void;
}

export function AddLinuxHostStep({ addressRef, onBack, onAdd, onFixWithClaude, onContinue }: AddLinuxHostStepProps) {
  const appKey = AppKey.useAppKey();
  // The pairing code in the command, made once for each time the step opens.
  const [code] = useState(AccessCommand.newCode);
  const [address, setAddress] = useState('');
  const [port, setPort] = useState('22');
  const [problem, setProblem] = useState<ConnectionProblem | undefined>(undefined);
  // The setup under way, from Connect until Stop or Back.
  const [setup, setSetup] = useState<{ host: LinuxHost; run: HostSetupRun } | null>(null);
  const steps = useSyncExternalStore(setup ? setup.run.subscribe : noSubscription, setup ? setup.run.steps : noSteps);
  // How the app reaches the host, and who it runs Claude as there, once it can.
  const reached = setup?.run.host() ?? null;
  // The setup whose host has been added, so it's added once.
  const added = useRef<HostSetupRun | null>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const accessCommand = appKey?.key === undefined ? undefined : AccessCommand.of(appKey.key, code);
  const ready = setup !== null && HostSetupStatus.isReady(steps);
  const failed = setup !== null && HostSetupStatus.failed(steps) !== null;
  // The host, as the words around the command name it, before its address is typed too.
  const hostName = address.trim() || 'the host';

  // The host is in once the app can run Claude there.
  useEffect(() => {
    if (!setup || !reached || added.current === setup.run) return;
    added.current = setup.run;
    const { address, port } = setup.host;
    onAdd({ name: address, address, reach: reached.reach, linux: { user: reached.user, port } });
  }, [setup, reached, onAdd]);

  useEffect(() => {
    if (ready) continueRef.current?.focus();
  }, [ready]);

  // A setup under way stops when the step goes, or goes back to the fields.
  useEffect(() => () => setup?.run.stop(), [setup]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (setup) return;
    const checked = ConnectionDetails.check(address, port);
    if ('problem' in checked) {
      setProblem(checked.problem);
      return;
    }
    setProblem(undefined);
    setSetup({ host: checked.host, run: new HostSetupRun({ ...checked.host, code }) });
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
            accessCommand={accessCommand}
            onRetry={handleRetry}
            onFixWithClaude={onFixWithClaude ? handleFixWithClaude : undefined}
          />
        ) : (
          <ol className="flex flex-col">
            <NumberedStep number={1} title="The host's address">
              <ConnectionFields
                ref={addressRef}
                address={address}
                port={port}
                problem={problem}
                onAddressChange={setAddress}
                onPortChange={setPort}
              />
            </NumberedStep>
            <NumberedStep number={2} title={`Run this command on ${hostName}`} last>
              {appKey?.error !== undefined && <p className="text-small-relaxed text-destructive">{appKey.error}</p>}
              {accessCommand !== undefined && <HostCommand command={accessCommand} host={hostName} copyLabel="Copy the command" />}
              <p className="text-small-relaxed text-muted-foreground">
                Run it as the user you want Claude to run as. It uses sudo to create a system user, floqix, which the app logs in as with its own SSH key. Then press Connect.
              </p>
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
