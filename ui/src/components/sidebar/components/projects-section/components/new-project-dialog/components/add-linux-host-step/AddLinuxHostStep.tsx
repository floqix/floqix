import { useEffect, useRef, useState, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AccessCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/accessCommand';
import { ConnectionWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionWords';
import { HostSetupRun } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/host-setup-run/hostSetupRun';
import { HostSetupStatus } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupStatus';
import { HostSetupSteps } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import type { LinuxHost } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/LinuxHost';
import type { SetupStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep';
import { AddressFields } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/AddressFields';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import type { Host } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';
import { ConnectionStatus } from './components/ConnectionStatus';
import { HostCommand } from './components/HostCommand';
import { SetupChapters } from './components/setup-chapters/SetupChapters';

// The scrolling part of the step, over its buttons, as Add a container's: a thin
// scrollbar when it's taller than the dialog has room for. Kept whole for Tailwind to find.
const BODY = 'min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// Add a host, a step of the New project dialog that adds a Linux host and sets it up over
// SSH, as the user picked in design reviews (see CLAUDE.md beside it). First, two numbered
// steps, as Add a container has for a remote host: the host's address (AddressFields), and
// the command to run there (AccessCommand), which authorizes the app to run commands as the
// user who runs it. As the user asked, there's nothing to press: the app looks for the host
// from the moment it has an address (HostSetupRun), a line under the command says what it
// waits for (ConnectionStatus), and once the command has run it connects, both steps tick
// themselves off, and it says so (onConnect). The step then shows the setup, while settingUp
// is set, in three chapters (SetupChapters), with the line beside the buttons saying where it
// is, which a screen reader hears.
//
// The host is added (onAdd), as the app keeps hosts, named by its address, with how the app
// reaches it, the user Claude runs as there and its SSH port, as soon as the app can run
// Claude there, so it stays added whatever comes after. Then claude there is asked whether
// it's signed in, and when it isn't, the last step signs it in, as Add a container's does
// (see HostSignIns). A step that fails can be fixed with Claude (onFixWithClaude), which
// works on it from the local machine, once there's somewhere for it to go; until then the
// step offers Try again alone.
//
// Back goes back a step (onBack), as New project's back arrow does: before the app has
// connected, to which kind of host to add; and after it, where it says Stop while the setup
// runs, to the address and the command, as they were, which stops the setup as settingUp
// goes. The app then connects again only once you say so there, or change the address. Once
// the host is added there's nothing to go back from, and Sign in later goes on to a project
// there (onContinue) without signing Claude in, which a chat there asks for when it needs it.
// Once Claude is signed in, New project on the host takes its place, and the focus.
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
  const run = HostSetupRun.useHostSetupRun(window.hosts);
  const view = run.view();
  // The host the setup shown is of, once the app has connected to it.
  const host = settingUp && view.settingUp ? run.linuxHost() : undefined;
  // The host's ID, once it has been added.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const signIn = hostId === undefined ? undefined : (signIns.stateOf(hostId) ?? { step: 'checking' });
  const steps = [...(view.steps ?? []), HostSetupSteps.signIn(signIn)];
  const continueRef = useRef<HTMLButtonElement>(null);
  const command = appKey?.key === undefined ? undefined : AccessCommand.of(appKey.key, run.code);
  const connected = ConnectionWords.isConnected(view);
  const ready = host !== undefined && HostSetupStatus.isReady(steps);
  const failed = host !== undefined && HostSetupStatus.failed(steps) !== null;
  const name = ConnectionWords.nameOf(view);

  // The host is added once the app can run Claude there.
  useEffect(() => {
    const reached = run.linuxHost();
    if (!view.host || !reached || hostId !== undefined) return;
    const { address, port } = reached;
    const { id } = onAdd({ name: address, address, reach: view.host.reach, linux: { user: view.host.user, port } });
    signIns.check(id);
    setHostId(id);
  }, [view.host]);

  // Once the app has connected, New project goes on to the setup, and once it has gone back
  // from that, the setup stops.
  useEffect(() => {
    if (view.settingUp) onConnect();
  }, [view.settingUp]);

  useEffect(() => {
    if (!settingUp) run.pause();
  }, [settingUp]);

  // Coming back to the app's window, maybe from running the command, has the app look at once
  // whether it has run.
  useEffect(() => {
    window.addEventListener('focus', run.windowFocused);
    return () => window.removeEventListener('focus', run.windowFocused);
  }, [run]);

  useEffect(() => {
    if (ready) continueRef.current?.focus();
  }, [ready]);

  function handleFixWithClaude(step: SetupStep) {
    if (host) onFixWithClaude?.(host, step);
  }

  function handleContinue() {
    onContinue();
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className={BODY}>
        {host ? (
          <SetupChapters
            steps={steps}
            host={host}
            hostId={hostId}
            onRetry={run.retry}
            onFixWithClaude={onFixWithClaude ? handleFixWithClaude : undefined}
          />
        ) : (
          <ol className="flex flex-col">
            <NumberedStep number={1} title="Enter the host's address" done={ConnectionWords.lookup(view) === 'found'}>
              <AddressFields
                ref={addressRef}
                address={view.address}
                port={view.port}
                problem={view.problem}
                lookup={ConnectionWords.lookup(view)}
                connected={connected && !view.stopped}
                onAddressChange={run.changeAddress}
                onPortChange={run.changePort}
              />
            </NumberedStep>
            <NumberedStep number={2} title={`Run this on ${name}`} done={connected} last>
              {appKey?.error === undefined ? (
                <HostCommand command={command} host={name} onCopy={run.commandCopied} />
              ) : (
                <p className="text-small-relaxed text-destructive">{appKey.error}</p>
              )}
              <p className="text-small-relaxed text-muted-foreground">
                Run it as the user you want Claude to run as. It uses sudo to create a system user, floqix, which the app logs in as with its own SSH key.
              </p>
              <ConnectionStatus view={view} onRetry={run.retry} onResume={run.resume} />
            </NumberedStep>
          </ol>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
        <p role="status" className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">
          {host && HostSetupStatus.line(steps, host)}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {!host && (
            <button type="button" onClick={onBack} className={DIALOG_BUTTONS.secondary}>
              Back
            </button>
          )}
          {host && hostId === undefined && (
            <button type="button" onClick={onBack} className={DIALOG_BUTTONS.secondary}>
              {failed ? 'Back' : 'Stop'}
            </button>
          )}
          {hostId !== undefined && !ready && (
            <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
              Sign in later
            </button>
          )}
          {host && ready && (
            <button ref={continueRef} type="button" onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
              New project on {host.address}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
