import { useCallback } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CommandBox } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/components/CommandBox';
import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { DemoHostList } from '../lib/demoHostList';
import { DemoUpdateRun } from '../lib/demoUpdateRun';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// A public key and a pairing code for the demo's command, which nothing checks.
const DEMO_KEY = { key: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDemoKeyForTheDesignReviewOnly floqix-app' };
const DEMO_CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';

// How a demo updates a host (host), the same in every option, so that only how each shows
// the update differs. For a remote host, it shows the command you ran to add it, which
// updates it when run again, and waits for the host to come back on the latest version.
// For a container on the local machine, the app downloads the image and recreates the
// container itself, once you press Update. Either way, it says first what updating stops
// and what it keeps. Once the host is up to date, it goes to onUpdated.
interface UpdateHostDialogProps {
  host: DemoHost | undefined;
  startKey: number;
  onOpenChange: (open: boolean) => void;
  onUpdated: (key: string) => void;
}

export function UpdateHostDialog({ host, startKey, onOpenChange, onUpdated }: UpdateHostDialogProps) {
  const key = host?.key;
  const handleDone = useCallback(() => {
    if (key) onUpdated(key);
  }, [key, onUpdated]);
  const run = DemoUpdateRun.useDemoUpdateRun(host?.local ? 'confirm' : 'command', startKey, handleDone);

  if (!host) return <Dialog open={false} onOpenChange={onOpenChange} title="" />;
  const phase = run.phase();
  const busy = phase === 'downloading' || phase === 'recreating';

  return (
    <Dialog open onOpenChange={onOpenChange} title={`Update ${host.name}`} description={describe(host)} wide={!host.local} closeDisabled={busy}>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {phase !== 'done' && <WhatItStops host={host} />}
        {!host.local && phase === 'command' && (
          <>
            <p className="text-control text-foreground">Run this on {host.name}, as you did to add it:</p>
            <CommandBox kind={host.kind === 'ssh' ? 'ssh-host' : 'container'} appKey={DEMO_KEY} code={DEMO_CODE} port={2222} onCopy={noop} />
          </>
        )}
        <div role="status" className="flex flex-col">
          {phase === 'command' && (
            <StepLine state="pending" title={`Waiting for ${host.name} to restart`} detail="The app connects again by itself" />
          )}
          {phase === 'restarting' && <StepLine state="running" title={`Connecting to ${host.name}`} />}
          {phase === 'downloading' && <StepLine state="running" title="Downloading the image" detail={`${run.percent()}%`} />}
          {phase === 'recreating' && <StepLine state="running" title="Recreating the container" />}
          {phase === 'done' && <StepLine state="done" title={`${host.name} is up to date`} detail={`Version ${DemoHostList.LATEST}`} />}
        </div>
        {phase === 'command' && (
          <button type="button" onClick={run.commandRan} className={`self-start ${PageButtons.QUIET_SM}`}>
            Demo only: the command has run
          </button>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        {phase === 'confirm' && (
          <>
            <DialogClose asChild>
              <button type="button" className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </DialogClose>
            <button type="button" onClick={run.startDownload} className={DIALOG_BUTTONS.primary}>
              Update
            </button>
          </>
        )}
        {phase !== 'confirm' && (
          <DialogClose asChild>
            <button type="button" disabled={busy} className={phase === 'done' ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
              {phase === 'done' ? 'Done' : 'Close'}
            </button>
          </DialogClose>
        )}
      </div>
    </Dialog>
  );
}

// What the host runs and what's latest, or why the app can't connect to it.
function describe(host: DemoHost) {
  if (host.status === 'too-old') return `${host.name} is too old for this version of Floqix, so the app can't connect to it.`;
  const what = host.kind === 'ssh' ? `The host server on ${host.name} is` : `${host.name}'s image is`;
  return `${what} version ${host.version}, and ${DemoHostList.LATEST} is the latest.`;
}

// What updating stops, in amber while Claude is working there, and what it keeps.
interface WhatItStopsProps {
  host: DemoHost;
}

function WhatItStops({ host }: WhatItStopsProps) {
  const working = DemoHostList.workingIn(host);
  const how = host.kind === 'ssh' ? 'restarts the host server' : 'recreates the container';
  const kept =
    host.kind === 'ssh'
      ? 'Its projects, and Claude’s sign-in and history, stay as they are.'
      : 'It keeps its projects, and Claude’s sign-in and history. What Claude installed there with sudo is lost.';

  return (
    <div className="flex flex-col gap-2">
      {working > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-card px-3 py-2 text-control text-foreground">
          <DangerTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />
          <span>
            Claude is working in {working} {working === 1 ? 'session' : 'sessions'} on {host.name}. Updating {how}, which stops{' '}
            {working === 1 ? 'it' : 'them'}, so you may want to wait until Claude is done.
          </span>
        </p>
      )}
      <p className="text-small text-muted-foreground">
        Updating {how}. {kept}
      </p>
    </div>
  );
}

function noop() {}
