import { useState } from 'react';
import { Box, FolderPlus, Infinity as InfinityIcon, LockOpen, Servers, Shield } from '@mynaui/icons-react';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ChoiceTile } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/host-kind-list/components/ChoiceTile';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import { AddContainerFlow } from './AddContainerFlow';
import { DemoDialog } from './DemoDialog';
import { DemoFrame } from './DemoFrame';
import { DemoNote } from './DemoNote';
import { FolderList } from './FolderList';
import { RecreateNote } from './RecreateNote';

// How an icon in a tile looks. Kept whole for Tailwind to find.
const MEANING_ICON = 'shrink-0 text-muted-foreground';

// Option B: a container with your folders, a third tile beside the container and the SSH host, which
// asks for its folders in a step of its own, before it starts on a button.
export function KindDemo() {
  return (
    <DemoFrame hint="Pick how the app runs Claude. Container with your folders asks for the folders before it starts." options={{ startsOnRequest: true }}>
      {(container) => <KindFlow container={container} />}
    </DemoFrame>
  );
}

// Option B's dialogs for its container, from the kinds on.
interface KindFlowProps {
  container: DemoContainer;
}

function KindFlow({ container }: KindFlowProps) {
  const [kind, setKind] = useState('');

  function handlePick(picked: string) {
    // A container without folders starts by itself, as today's does.
    container.waitForRequests(picked !== 'container');
    setKind(picked);
  }

  function handleBack() {
    container.waitForRequests(true);
    setKind('');
  }

  function handleClose() {
    setKind('closed');
  }

  if (kind === 'closed') {
    return (
      <DemoNote action="Open it again" onAction={handleBack}>
        The dialog is closed.
      </DemoNote>
    );
  }
  if (kind === 'ssh-host') {
    return (
      <DemoDialog title="Add a host" description="A Linux host, where Claude runs directly, as you, with its tools and files." step={kind} takesFocus={container.isUsed()} onBack={handleBack} onClose={handleClose}>
        <div className="flex flex-col gap-3 px-5 pt-1 pb-5">
          <p className="text-control text-pretty text-foreground">An SSH host needs no mounted folders, as Claude works in the host&apos;s own. Add a host stays as it is.</p>
          <div className="flex">
            <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
              Back
            </button>
          </div>
        </div>
      </DemoDialog>
    );
  }
  if (kind === 'container') return <AddContainerFlow container={container} onBack={handleBack} />;
  if (kind === 'container-with-folders') {
    return (
      <AddContainerFlow
        container={container}
        onBack={handleBack}
        foldersStep={<FolderList container={container} titled />}
        underStart={container.asksToStart() ? container.isThere() ? <RecreateNote container={container} /> : <StartButton container={container} /> : undefined}
      />
    );
  }
  return (
    <DemoDialog title="Add a container or host" description="How the app runs Claude there. You pick once, for each one you add." step="kinds" takesFocus={container.isUsed()} onClose={handleClose}>
      <div className="flex min-h-0 flex-col gap-1.5 overflow-y-auto px-5 pt-1 pb-5">
        <KindTile kind="container" onPick={handlePick} />
        <KindTile kind="container-with-folders" onPick={handlePick} />
        <KindTile kind="ssh-host" onPick={handlePick} />
      </div>
    </DemoDialog>
  );
}

// A tile for one kind (kind), drawn as New project's are (see HostKindList), which picks it
// (onPick).
interface KindTileProps {
  kind: string;
  onPick: (kind: string) => void;
}

function KindTile({ kind, onPick }: KindTileProps) {
  const keepsGoing = { icon: <InfinityIcon size={12} aria-hidden="true" className={MEANING_ICON} />, text: "Keeps going while you're offline" };

  function handleClick() {
    onPick(kind);
  }

  if (kind === 'ssh-host') {
    return (
      <ChoiceTile
        icon={<Servers size={16} aria-hidden="true" className={MEANING_ICON} />}
        name="SSH host"
        description="A Linux host you reach over SSH, where Claude runs directly, as you."
        meanings={[keepsGoing, { icon: <LockOpen size={12} aria-hidden="true" className={MEANING_ICON} />, text: 'Claude can use the whole host' }]}
        onClick={handleClick}
      />
    );
  }
  if (kind === 'container-with-folders') {
    return (
      <ChoiceTile
        icon={<FolderPlus size={16} aria-hidden="true" className={MEANING_ICON} />}
        name="Container with your folders"
        description="The app's container, with folders from the machine it's on mounted in it."
        meanings={[keepsGoing, { icon: <FolderPlus size={12} aria-hidden="true" className={MEANING_ICON} />, text: 'Claude sees the container and the folders you pick' }]}
        onClick={handleClick}
      />
    );
  }
  return (
    <ChoiceTile
      icon={<Box size={16} aria-hidden="true" className={MEANING_ICON} />}
      name="Container"
      description="The app's container, with Docker, on your local machine or a remote host."
      meanings={[keepsGoing, { icon: <Shield size={12} aria-hidden="true" className={MEANING_ICON} />, text: 'Claude sees only the container' }]}
      onClick={handleClick}
    />
  );
}

// Starts a demo's container with the folders you've picked, near-black, and disabled while one of
// them isn't done.
interface StartButtonProps {
  container: DemoContainer;
}

function StartButton({ container }: StartButtonProps) {
  function handleClick() {
    container.start();
  }

  return (
    <div className="flex">
      <button type="button" disabled={!container.folders.areFinished()} onClick={handleClick} className={DIALOG_BUTTONS_SMALL.primary}>
        Start the container
      </button>
    </div>
  );
}
