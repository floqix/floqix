import { useState, type createRef } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { StepLine } from '@/components/StepLine';
import type { Host, LocalSetupState } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';
import { HostStatuses } from '@/services/hostStatuses';
import { HostVersions } from '@/services/host-versions/hostVersions';
import type { HostListing } from '../../lib/interfaces/HostListing';
import { CommandUpdate } from './components/CommandUpdate';
import { InPlaceUpdate } from './components/InPlaceUpdate';
import { LocalUpdate } from './components/LocalUpdate';
import { WhatItStops } from './components/WhatItStops';
import { HostServerUpdate } from './lib/hostServerUpdate';
import type { InPlaceUpdateState } from './lib/in-place-update-state/inPlaceUpdateState';
import { RestartingHostServer } from './lib/in-place-update-state/restartingHostServer';
import { LocalContainerUpdate } from './lib/localContainerUpdate';
import { RestartWait } from './lib/restartWait';

// Updating a host (listing, with its host) to the latest version of the host server, which
// a host's Update to on the Hosts page opens. No host updates by itself, but Update has it done,
// with nothing to run anywhere: a remote host's own host server installs the version in place
// of its files, and restarts (InPlaceUpdate), and the container on the local machine the app
// recreates from the latest image (LocalUpdate). A host server from before it could update
// itself, or one the app can't reach, takes the command you ran to add the host, run there
// again (CommandUpdate). Each says first what updating stops, warning while Claude is working
// there, and what it keeps (WhatItStops), and ends once the app has connected to the host again,
// on the latest version. The dialog can be closed while a remote host updates, which goes on
// there. When it closes, the focus goes back to Update to, or once that has gone, as the host is
// up to date, to returnFocusTo.
interface UpdateHostDialogProps {
  listing: HostListing & { host: Host };
  latest: string;
  returnFocusTo: ReturnType<typeof createRef<HTMLElement>>;
  onOpenChange: (open: boolean) => void;
}

export function UpdateHostDialog({ listing, latest, returnFocusTo, onOpenChange }: UpdateHostDialogProps) {
  const { host, name, said } = listing;
  const version = said?.version;
  const connected = HostStatuses.useHostStatuses().statusOf(host.id) === 'connected';
  const updatesItself = HostVersions.useHostVersions().updatesItself(host.id);
  const [localSetup, setLocalSetup] = useState<LocalSetupState>();
  const [inPlace, setInPlace] = useState<InPlaceUpdateState>();
  const local = host.reach !== undefined && HostLine.isLocalMachine(host.reach);
  const upToDate = connected && said !== undefined && !listing.update;
  // Back as the version it installed, a host is done updating, even when a newer one has come
  // out meanwhile, which it then has an update to.
  const restarted = inPlace instanceof RestartingHostServer && connected && version === inPlace.version;
  const updating = restarted ? undefined : inPlace;
  const started = localSetup !== undefined || updating !== undefined;
  const withCommand = !local && !updating && !(connected && updatesItself);
  const busy = localSetup !== undefined && localSetup.step !== 'failed' && !upToDate;
  const description = upToDate ? undefined : `The host server on ${name} is ${version ? `version ${version}` : 'from before versions'}, and ${latest} is the latest.`;
  RestartWait.useRetries(host.id, !local);

  function handleUpdate() {
    if (local) LocalContainerUpdate.start(setLocalSetup);
    else HostServerUpdate.start(host.id, setInPlace);
  }

  return (
    <Dialog open onOpenChange={onOpenChange} title={`Update ${name}`} description={description} wide={!local} closeDisabled={busy} returnFocusTo={returnFocusTo}>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {upToDate ? (
          <div role="status" className="flex flex-col">
            <StepLine state={SetupStepStates.DONE} title={`${name} is up to date`} detail={`Version ${version}`} />
          </div>
        ) : (
          <>
            {!started && <WhatItStops listing={listing} recreates={local || (withCommand && !host.linux)} />}
            {localSetup && <LocalUpdate id={host.id} setup={localSetup} onRetry={handleUpdate} />}
            {updating && <InPlaceUpdate host={host} latest={latest} state={updating} onRetry={handleUpdate} />}
            {withCommand && <CommandUpdate host={host} updatesItself={updatesItself} />}
          </>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        {upToDate || started || withCommand ? (
          <DialogClose asChild>
            <button type="button" disabled={busy} className={upToDate ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
              {upToDate ? 'Done' : 'Close'}
            </button>
          </DialogClose>
        ) : (
          <>
            <DialogClose asChild>
              <button type="button" className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </DialogClose>
            <button type="button" onClick={handleUpdate} className={DIALOG_BUTTONS.primary}>
              Update
            </button>
          </>
        )}
      </div>
    </Dialog>
  );
}
