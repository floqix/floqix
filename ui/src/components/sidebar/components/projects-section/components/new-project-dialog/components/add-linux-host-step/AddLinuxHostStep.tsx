import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AccessCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/accessCommand';
import { ConnectionDetails, type ConnectionProblem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionDetails';
import { HostSetupRun } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupRun';
import { HostSetupStatus } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupStatus';
import { HostSetupSteps } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import type { LinuxHost } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/LinuxHost';
import type { SetupStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import { PairingCode } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/pairingCode';
import type { Host } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';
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
// steps, as Add a container has for a remote host: the host's address (ConnectionFields), and
// the command to run there (AccessCommand), which authorizes the app to run commands as the
// user who runs it. Connect checks the fields, starts the setup (HostSetupRun) and says so
// (onConnect), and the step then shows it, while settingUp is set, in three chapters
// (SetupChapters), with the line beside the buttons saying where it is, which a screen
// reader hears.
//
// The host is added (onAdd), as the app keeps hosts, named by its address, with how the app
// reaches it, the user Claude runs as there and its SSH port, as soon as the app can run
// Claude there, so it stays added whatever comes after. Then claude there is asked whether
// it's signed in, and when it isn't, the last step signs it in, as Add a container's does
// (see HostSignIns). A step that fails can be fixed with Claude (onFixWithClaude), which
// works on it from the local machine, once there's somewhere for it to go; until then the
// step offers Try again alone.
//
// Back goes back a step (onBack), as New project's back arrow does: before Connect, to which
// kind of host to add; and after it, where it says Stop while the setup runs, to the address
// and the command, as they were, which stops the setup as settingUp goes. Once the host is
// added there's nothing to go back from, and Sign in later goes on to a project there
// (onContinue) without signing Claude in, which a chat there asks for when it needs it. Once
// Claude is signed in, New project on the host takes its place, and the focus.
interface AddLinuxHostStepProps {
  addressRef?: Ref<HTMLInputElement>;
  settingUp: boolean;
  onConnect: () => void;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) => Host;
  onFixWithClaude?: (host: LinuxHost, step: SetupStep) => void;
  onContinue: () => void;
}

export function AddLinuxHostStep({ addressRef, settingUp, onConnect, onBack, onAdd, onFixWithClaude, onContinue }: AddLinuxHostStepProps) {
  const appKey = AppKey.useAppKey();
  const signIns = HostSignIns.useHostSignIns();
  // The pairing code in the command, made once for each time the step opens.
  const [code] = useState(PairingCode.create);
  const [address, setAddress] = useState('');
  const [port, setPort] = useState('22');
  const [problem, setProblem] = useState<ConnectionProblem | undefined>(undefined);
  // The setup Connect started last, and the one to show, which is none once Stop or Back has
  // gone back from it.
  const [started, setStarted] = useState<{ host: LinuxHost; run: HostSetupRun } | null>(null);
  const setup = settingUp ? started : null;
  const ran = useSyncExternalStore(setup ? setup.run.subscribe : noSubscription, setup ? setup.run.steps : noSteps);
  // How the app reaches the host, and who it runs Claude as there, once it can.
  const reached = setup?.run.host() ?? null;
  // The host's ID, once it has been added.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const signIn = hostId === undefined ? undefined : (signIns.stateOf(hostId) ?? { step: 'checking' });
  const steps = [...ran, HostSetupSteps.signIn(signIn)];
  const continueRef = useRef<HTMLButtonElement>(null);
  const accessCommand = appKey?.key === undefined ? undefined : AccessCommand.of(appKey.key, code);
  const ready = setup !== null && HostSetupStatus.isReady(steps);
  const failed = setup !== null && HostSetupStatus.failed(steps) !== null;
  // The host, as the words around the command name it, before its address is typed too.
  const hostName = address.trim() || 'the host';

  // The host is added once the app can run Claude there.
  useEffect(() => {
    if (!setup || !reached || hostId !== undefined) return;
    const { address, port } = setup.host;
    const { id } = onAdd({ name: address, address, reach: reached.reach, linux: { user: reached.user, port } });
    signIns.check(id);
    setHostId(id);
  }, [reached]);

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
    setStarted({ host: checked.host, run: new HostSetupRun({ ...checked.host, code }) });
    onConnect();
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
            hostId={hostId}
            accessCommand={accessCommand}
            onRetry={handleRetry}
            onFixWithClaude={onFixWithClaude ? handleFixWithClaude : undefined}
          />
        ) : (
          <ol className="flex flex-col">
            <NumberedStep number={1} title="Enter the host's address">
              <ConnectionFields
                ref={addressRef}
                address={address}
                port={port}
                problem={problem}
                onAddressChange={setAddress}
                onPortChange={setPort}
              />
            </NumberedStep>
            <NumberedStep number={2} title={`Run this on ${hostName}`} last>
              {appKey?.error === undefined ? (
                <HostCommand command={accessCommand} host={hostName} />
              ) : (
                <p className="text-small-relaxed text-destructive">{appKey.error}</p>
              )}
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
          {setup && hostId === undefined && (
            <button type="button" onClick={onBack} className={DIALOG_BUTTONS.secondary}>
              {failed ? 'Back' : 'Stop'}
            </button>
          )}
          {hostId !== undefined && !ready && (
            <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
              Sign in later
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
