import { useEffect, type Ref } from 'react';
import { ClaudeSignInPanel } from '@/components/claude-sign-in-panel/ClaudeSignInPanel';
import { LocalSetupSteps } from '@/components/local-setup-steps/LocalSetupSteps';
import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import type { HostAddress } from '@/lib/bridge';
import { HostKinds } from '@/lib/host-kind/hostKinds';
import { InstallSteps } from '@/lib/installSteps';
import { HostSignIns } from '@/services/hostSignIns';
import { AddressFields } from './components/AddressFields';
import { ContainerAdvancedSection } from './components/ContainerAdvancedSection';
import { NumberedStep } from './components/NumberedStep';
import { RemoteSetupSteps } from './components/RemoteSetupSteps';
import type { HostSetupRun } from './lib/host-setup-run/hostSetupRun';
import { KeptScroll } from './lib/keptScroll';
import { WaitingWords } from './lib/waitingWords';

// The numbered steps that set a container or an SSH host up, as run goes through them, which
// Add a container and Add a host show (AddHostStep), and Reconnect on the Hosts page
// (ReconnectHostDialog), as the user picked in design reviews: all there from the start, each
// ticking itself off as it's done, with nothing to press between them. First comes the host's
// address and port (AddressFields), which, as the user asked, can be the local machine's or a
// remote host's, so nothing asks which of the two it is, and for a container, under Advanced,
// the host's folder to mount in it, if any (ContainerAdvancedSection); then getting the app's
// host server running there, which one command does (RemoteSetupSteps), but for a container on
// the local machine, which the app gets running itself (LocalSetupSteps), with the command
// showing until there's an address, and for a host that the app has already, only once the app
// couldn't connect to it as it did before; then installing Claude Code there, a step for each
// thing the installer does (InstallSteps); and then signing Claude in there (ClaudeSignInPanel).
// The app goes on by itself from the moment it has an address, and stops as the steps go: the
// first ticks itself off once the host is found, and the second once the app has connected to
// it. The last two wait, disabled, until the step before each is done: the sign-in gets the host
// only once Claude Code is there.
//
// Once the app has connected to the host, onReached takes its address, or localhost for the
// local machine, with how the app reaches it (see Host), and gives its ID, which hostId is from
// then on. Claude Code is installed there then, unless it's there from before, and claude is
// asked whether it's signed in. Once it's a host of the app's, its address stays as it is, but
// another folder can still be mounted in a container, as the app connects to the one on the
// local machine before you've had time to enter one. That starts over from the second step.
// addressRef is the address, for the dialog to focus.
//
// Its look: the steps 20px in from the dialog's sides, scrolling with a thin scrollbar when
// they're taller than the dialog has room for. Where they were scrolled stays while they're
// hidden (KeptScroll).
interface HostSetupStepsProps {
  run: HostSetupRun;
  hostId?: number;
  addressRef?: Ref<HTMLInputElement>;
  onReached: (host: HostAddress) => number;
}

export function HostSetupSteps({ run, hostId, addressRef, onReached }: HostSetupStepsProps) {
  const signIns = HostSignIns.useHostSignIns();
  const stepsRef = KeptScroll.useKeptScroll();
  const host = run.host();
  const name = WaitingWords.nameOf(host);
  const addressState = WaitingWords.addressState(host);
  const reached = run.reached();
  const connected = reached !== undefined;
  // The host's ID while the app is connected to it, which the last two steps wait for.
  const connectedId = connected ? hostId : undefined;
  const signIn = connectedId === undefined ? undefined : signIns.stateOf(connectedId);
  const installSteps = InstallSteps.useInstallSteps(signIn);
  const installed = connectedId !== undefined && InstallSteps.installed(installSteps);
  let gettingItRunning = run.takesCommand() ? `Run this on ${name}` : `Connect to ${name}`;
  if (host.localSetup) gettingItRunning = 'Start the container on your local machine';

  useEffect(() => {
    if (reached) signIns.install(onReached({ address: name, ...reached }));
  }, [reached?.reach]);

  // What installs Claude Code in the container, or signs Claude in there, goes with it when it's
  // recreated, and starts over once the app has connected to the new one.
  function handleMountChange(mount: string) {
    if (hostId !== undefined) signIns.stop(hostId);
    run.changeMount(mount);
  }

  function handleInstallAgain() {
    if (hostId !== undefined) signIns.install(hostId);
  }

  return (
    <div ref={stepsRef} className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <ol className="flex flex-col">
        <NumberedStep number={1} title="Enter the host's address" done={addressState?.isFound() === true && host.mountProblem === undefined}>
          <AddressFields
            ref={addressRef}
            address={host.address}
            port={host.port}
            problem={host.problem}
            state={addressState}
            connected={connected || hostId !== undefined}
            onAddressChange={run.changeAddress}
            onPortChange={run.changePort}
          />
          {host.kind === HostKinds.CONTAINER.text && <ContainerAdvancedSection mount={host.mount} problem={host.mountProblem} onMountChange={handleMountChange} />}
        </NumberedStep>
        <NumberedStep number={2} title={gettingItRunning} done={connected}>
          {host.localSetup ? (
            <LocalSetupSteps setup={host.localSetup} onRetry={run.retry} onRecreate={run.recreate} />
          ) : (
            <RemoteSetupSteps host={host} takesCommand={run.takesCommand()} code={run.code()} mount={run.mount()} onCopy={run.commandCopied} onRetry={run.retry} />
          )}
        </NumberedStep>
        <NumberedStep number={3} title="Install Claude Code" done={installed} waiting={connectedId === undefined}>
          <SetupStepSummary steps={installSteps} label="Installing Claude Code" onRetry={handleInstallAgain} />
        </NumberedStep>
        <NumberedStep number={4} title="Sign Claude in" done={signIn?.step === 'signed-in'} waiting={!installed} last>
          {/* As tall as the sign-in's two rows, so the page stays where it is once it's done. */}
          <div className="min-h-[57px]">
            <ClaudeSignInPanel hostId={installed ? connectedId : undefined} focusOnArrival />
          </div>
        </NumberedStep>
      </ol>
    </div>
  );
}
