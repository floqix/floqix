import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { ClaudeSignInPanel } from '@/components/claude-sign-in-panel/ClaudeSignInPanel';
import { CommandBox } from '@/components/CommandBox';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { LocalSetupSteps } from '@/components/local-setup-steps/LocalSetupSteps';
import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import { AddressFields } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/AddressFields';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import { HostSetupRun } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/host-setup-run/hostSetupRun';
import { RemoteSteps } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/remoteSteps';
import { WaitingWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/waitingWords';
import { HostLine } from '@/lib/hostLine';
import { InstallSteps } from '@/lib/installSteps';
import { HostSignIns } from '@/services/hostSignIns';
import type { DemoHost } from '../../../../../../../../lib/DemoHost';
import { DemoHosts } from '../../../../../../../../lib/demoHosts';
import type { DemoServers } from '../../../../../../../../lib/demoServers';

// Reconnecting a host (host): Add a container or Add a host (see AddHostStep), of the same parts,
// opened on one the app has already. Its address is filled in, and the app starts at once, so what
// still works ticks itself off, and the dialog stops at the step that needs you. Where it differs:
// the command shows only once the app couldn't connect by itself, as a host that still has the
// app's key takes none; and as there's nothing to go back to, and its projects are there already,
// Close, and once all is done, Done, take the place of Back, Sign in later and New project, as in
// Update's dialog (see UpdateHostDialog).
//
// onReached is told once the app has connected to it. Close has the focus as it opens, rather
// than the address, so that the sign-in can take it as it comes up (see ClaudeSignInPanel).
interface ReconnectDialogProps {
  host: DemoHost;
  servers: DemoServers;
  returnFocusTo: RefObject<HTMLElement | null>;
  onReached: () => void;
  onOpenChange: (open: boolean) => void;
}

export function ReconnectDialog({ host, servers, returnFocusTo, onReached, onOpenChange }: ReconnectDialogProps) {
  const run = HostSetupRun.useHostSetupRun(servers, host.kind);
  const signIns = HostSignIns.useHostSignIns();
  const closeRef = useRef<HTMLButtonElement>(null);
  const setup = run.host();
  const name = WaitingWords.nameOf(setup);
  const lookup = WaitingWords.lookup(setup);
  const reached = run.reached() !== undefined;
  // Whether the app has looked and couldn't connect by itself, from when on the command shows.
  const [takesCommand, setTakesCommand] = useState(false);
  const signIn = reached ? signIns.stateOf(host.id) : undefined;
  const installSteps = InstallSteps.useInstallSteps(signIn);
  const installed = reached && InstallSteps.installed(installSteps);
  const done = signIn?.step === 'signed-in';

  useLayoutEffect(() => run.changeAddress(host.name), [run]);

  useEffect(() => {
    if (setup.remoteSetup?.step === 'look' && setup.remoteSetup.found !== 'looking') setTakesCommand(true);
  }, [setup.remoteSetup]);

  useEffect(() => {
    if (!reached) return;
    onReached();
    signIns.install(host.id);
  }, [reached]);

  useEffect(() => {
    if (done) closeRef.current?.focus();
  }, [done]);

  function handleCopy() {
    run.commandCopied();
    servers.runCommand(host.name);
  }

  function handleInstallAgain() {
    signIns.install(host.id);
  }

  let connecting = takesCommand ? `Run this on ${name}` : `Connect to ${name}`;
  if (setup.localSetup) connecting = 'Start the container on your local machine';

  return (
    <Dialog
      open
      onOpenChange={onOpenChange}
      title={`Reconnect ${host.name}`}
      description="The same steps as adding it. It keeps its projects and sessions."
      wide
      focusOnOpen={closeRef}
      returnFocusTo={returnFocusTo}
    >
      <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ol className="flex flex-col">
          <NumberedStep number={1} title="Enter the host's address" done={lookup === 'found'}>
            <AddressFields
              address={setup.address}
              port={setup.port}
              problem={setup.problem}
              lookup={lookup}
              connected={reached}
              onAddressChange={run.changeAddress}
              onPortChange={run.changePort}
            />
          </NumberedStep>
          <NumberedStep number={2} title={connecting} done={reached}>
            {setup.localSetup ? (
              <LocalSetupSteps setup={setup.localSetup} onRetry={run.retry} />
            ) : (
              <>
                {takesCommand && (
                  <CommandBox kind={host.kind} appKey={DemoHosts.APP_KEY} code={run.code} port={HostLine.portOf(setup.port) ?? HostLine.DEFAULT_PORT} onCopy={handleCopy} />
                )}
                <SetupStepSummary steps={RemoteSteps.of(setup)} label={`Connecting to ${name}`} onRetry={run.retry} />
              </>
            )}
          </NumberedStep>
          <NumberedStep number={3} title="Install Claude Code" done={installed} waiting={!reached}>
            <SetupStepSummary steps={installSteps} label="Installing Claude Code" onRetry={handleInstallAgain} />
          </NumberedStep>
          <NumberedStep number={4} title="Sign Claude in" done={done} waiting={!installed} last>
            {/* As tall as the sign-in's two rows, as in Add a container (see HostChecklist). */}
            <div className="min-h-[57px]">
              <ClaudeSignInPanel hostId={installed ? host.id : undefined} focusOnArrival />
            </div>
          </NumberedStep>
        </ol>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        <DialogClose asChild>
          <button ref={closeRef} type="button" className={done ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
            {done ? 'Done' : 'Close'}
          </button>
        </DialogClose>
      </div>
    </Dialog>
  );
}
