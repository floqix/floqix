import { useEffect, useState, type RefObject } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { CommandBox } from '@/components/CommandBox';
import { LocalSetupSteps } from '@/components/local-setup-steps/LocalSetupSteps';
import { StepLine } from '@/components/StepLine';
import type { Host, LocalSetupState } from '@/lib/bridge';
import { AppKey } from '@/lib/appKey';
import { HostLine } from '@/lib/hostLine';
import { PairingCode } from '@/lib/pairingCode';
import { HostStatuses } from '@/services/hostStatuses';
import type { HostListing } from '../lib/interfaces/HostListing';
import { LocalContainerUpdate } from '../lib/localContainerUpdate';

// How often the dialog has the app try a remote host again while it waits for it to come
// back, rather than wait out the connection's own backoff, up to a minute.
const RETRY_MS = 5000;

// Updating a host (listing, with its host) to the latest version of the host server, which
// a host's Update to on the Hosts page opens. As no host updates by itself, a remote host
// shows the command you ran to add it, which updates it when run again there, and waits for
// the host to come back on the latest version. The container on the local machine the app
// updates itself, once you press Update: it downloads the image and recreates the
// container (LocalSetupSteps). Either way, it says first what updating stops, warning while
// Claude is working there, and what it keeps. When it closes, the focus goes back to Update to,
// or once that has gone, as the host is up to date, to returnFocusTo.
interface UpdateHostDialogProps {
  listing: HostListing & { host: Host };
  latest: string;
  returnFocusTo: RefObject<HTMLElement | null>;
  onOpenChange: (open: boolean) => void;
}

export function UpdateHostDialog({ listing, latest, returnFocusTo, onOpenChange }: UpdateHostDialogProps) {
  const { host, name, version } = listing;
  const connected = HostStatuses.useHostStatuses().statusOf(host.id) === 'connected';
  const local = host.reach !== undefined && HostLine.isLocalMachine(host.reach);
  const [localSetup, setLocalSetup] = useState<LocalSetupState | undefined>(undefined);
  const upToDate = connected && version !== undefined && !listing.update;
  const busy = localSetup !== undefined && localSetup.step !== 'failed' && !upToDate;
  const what = listing.kind === 'ssh' ? `The host server on ${name} is` : `${name}'s image is`;
  const description = upToDate ? undefined : `${what} ${version ? `version ${version}` : 'from before versions'}, and ${latest} is the latest.`;

  return (
    <Dialog open onOpenChange={onOpenChange} title={`Update ${name}`} description={description} wide={!local} closeDisabled={busy} returnFocusTo={returnFocusTo}>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {!upToDate && localSetup === undefined && <WhatItStops listing={listing} />}
        {upToDate ? (
          <div role="status" className="flex flex-col">
            <StepLine state="done" title={`${name} is up to date`} detail={`Version ${version}`} />
          </div>
        ) : local ? (
          <LocalUpdate listing={listing} setup={localSetup} onSetup={setLocalSetup} />
        ) : (
          <RemoteUpdate listing={listing} />
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        {local && !upToDate && localSetup === undefined ? (
          <>
            <DialogClose asChild>
              <button type="button" className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </DialogClose>
            <LocalUpdateButton onSetup={setLocalSetup} />
          </>
        ) : (
          <DialogClose asChild>
            <button type="button" disabled={busy} className={upToDate ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
              {upToDate ? 'Done' : 'Close'}
            </button>
          </DialogClose>
        )}
      </div>
    </Dialog>
  );
}

// What updating stops, in amber while Claude is working there, and what it keeps.
interface WhatItStopsProps {
  listing: HostListing;
}

function WhatItStops({ listing }: WhatItStopsProps) {
  const { name, kind, sessions } = listing;
  const working = sessions.filter((session) => session.working).length;
  const how = kind === 'ssh' ? 'restarts the host server' : 'recreates the container';
  const kept =
    kind === 'ssh'
      ? 'Its projects, and Claude’s sign-in and history, stay as they are.'
      : 'It keeps its projects, and Claude’s sign-in and history. What Claude installed there with sudo is lost.';

  return (
    <div className="flex flex-col gap-2">
      {working > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-card px-3 py-2 text-control text-foreground">
          <DangerTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />
          <span>
            Claude is working in {working} {working === 1 ? 'session' : 'sessions'} on {name}. Updating {how}, which stops {working === 1 ? 'it' : 'them'}, so you
            may want to wait until Claude is done.
          </span>
        </p>
      )}
      <p className="text-small text-muted-foreground">
        Updating {how}. {kept}
      </p>
    </div>
  );
}

// A remote host's update: the command you ran to add it, with the app's key and a new
// pairing code, which setup takes as it did, and a line that waits for the host to come
// back, having the app try it again meanwhile.
interface RemoteUpdateProps {
  listing: HostListing & { host: Host };
}

function RemoteUpdate({ listing }: RemoteUpdateProps) {
  const { host, name } = listing;
  const statuses = HostStatuses.useHostStatuses();
  const status = statuses.statusOf(host.id);
  const appKey = AppKey.useAppKey();
  const [code] = useState(() => PairingCode.create());
  const target = HostLine.read(host.reach ?? '');
  const port = host.linux?.port ?? ('addresses' in target ? target.addresses[0]?.port : undefined) ?? HostLine.DEFAULT_PORT;

  useEffect(() => {
    if (status !== 'offline') return;
    const timer = setInterval(() => statuses.retry(host.id), RETRY_MS);
    return () => clearInterval(timer);
  }, [status, host.id]);

  return (
    <>
      <p className="text-control text-foreground">Run this on {name}, as you did to add it:</p>
      <CommandBox kind={host.linux ? 'ssh-host' : 'container'} appKey={appKey} code={code} port={port} onCopy={noop} />
      <div role="status" className="flex flex-col">
        <StepLine state="pending" title={`Waiting for ${name} to restart`} detail="The app connects again by itself" />
      </div>
    </>
  );
}

// The local container's update, once Update has started it (setup): the steps of getting
// it running again, which follow what the main process says (onSetup), with Try again on
// one that failed. Once it's running, the app connects to it again now.
interface LocalUpdateProps {
  listing: HostListing & { host: Host };
  setup: LocalSetupState | undefined;
  onSetup: (setup: LocalSetupState) => void;
}

function LocalUpdate({ listing, setup, onSetup }: LocalUpdateProps) {
  const statuses = HostStatuses.useHostStatuses();
  const id = listing.host.id;

  useEffect(() => {
    if (setup?.step === 'connected') statuses.retry(id);
  }, [setup?.step, id]);

  function handleRetry() {
    LocalContainerUpdate.start(onSetup);
  }

  if (!setup) return null;
  return <LocalSetupSteps setup={setup} onRetry={handleRetry} />;
}

// Update, which has the app update the local container, and follows how it goes (onSetup).
interface LocalUpdateButtonProps {
  onSetup: (setup: LocalSetupState) => void;
}

function LocalUpdateButton({ onSetup }: LocalUpdateButtonProps) {
  function handleClick() {
    LocalContainerUpdate.start(onSetup);
  }

  return (
    <button type="button" onClick={handleClick} className={DIALOG_BUTTONS.primary}>
      Update
    </button>
  );
}

function noop() {}
