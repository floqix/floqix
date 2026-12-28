import { useState } from 'react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { Sessions } from '@/components/sidebar/services/sessions/sessions';
import { AppUpdates } from '@/lib/app-updates/appUpdates';
import type { AppRelease } from '@/lib/bridge';

// The button that takes the app to another version (release), as Update or Go back
// (label), wherever the app offers one: the update banner and its What's new, and
// Settings' Updates tab, its recent versions and the dialogs they open. When this copy
// installs a version itself and the release carries what that takes (see AppUpdates), it
// installs the version in place of the one running: the button starts its download, says
// how much has come while it downloads, then turns into Restart to update, which quits
// the app, installs the version and starts the app again, or into Try again when the
// download failed. While Claude works in a chat on the local machine, or a command or
// subagent runs on in the background of one that stopped on an error, Restart to update
// asks first, as restarting stops it, where Claude on a host works on. Otherwise the button
// opens the release on GitHub, to download it there. Either way, onChosen hears when you
// choose the version, by starting its download or opening its release.
//
// Its look is a dialog's button, the smaller one (small) in a banner or a row, the main
// one or a grey one (secondary), as the place it's in has it. While the version downloads,
// it's disabled, faded to half, and its digits are all as wide as each other, so it keeps
// its width as they change.
interface UpdateButtonProps {
  release: AppRelease;
  label: string;
  small?: boolean;
  secondary?: boolean;
  onChosen?: () => void;
}

export function UpdateButton({ release, label, small = false, secondary = false, onChosen }: UpdateButtonProps) {
  const updates = AppUpdates.useAppUpdates();
  const sessions = Sessions.useSessions();
  const [asking, setAsking] = useState(false);
  const buttons = small ? DIALOG_BUTTONS_SMALL : DIALOG_BUTTONS;
  const look = secondary ? buttons.secondary : buttons.primary;
  const install = updates.installOf(release);
  const onHosts = new Set(sessions.projects.filter((project) => project.hostId !== undefined).map((project) => project.id));
  const local = sessions.tabs.filter((tab) => !(tab.projectId !== undefined && onHosts.has(tab.projectId)));
  const working = local.filter((tab) => tab.working).length;
  // What restarting stops, if anything, in the words of the dialog that asks first.
  const stops =
    working > 1
      ? `Claude is working in ${working} sessions, and restarting stops them. `
      : working === 1
        ? 'Claude is working in a session, and restarting stops it. '
        : local.some((tab) => tab.hasBackgroundWork)
          ? 'A command or subagent that Claude started is still running in the background, and restarting stops it. '
          : '';

  function handleOpen() {
    onChosen?.();
  }

  function handleInstall() {
    void updates.install(release);
    onChosen?.();
  }

  function handleRestart() {
    if (stops) setAsking(true);
    else updates.restart();
  }

  function handleConfirmRestart() {
    setAsking(false);
    updates.restart();
  }

  if (!updates.installsInPlace(release)) {
    return (
      <a href={release.url} onClick={handleOpen} className={look}>
        {label}
      </a>
    );
  }
  if (install?.state === 'downloading') {
    return (
      <button type="button" disabled className={look}>
        Downloading <span className="tabular-nums">{install.percent}%</span>
      </button>
    );
  }
  if (install?.state === 'ready') {
    return (
      <>
        <button type="button" onClick={handleRestart} className={look}>
          Restart to update
        </button>
        <ConfirmDialog
          open={asking}
          onOpenChange={setAsking}
          title="Restart to update?"
          description={`${stops}Floqix then opens again as ${release.version}.`}
          confirmLabel="Restart"
          onConfirm={handleConfirmRestart}
        />
      </>
    );
  }
  return (
    <button type="button" onClick={handleInstall} className={look}>
      {install?.state === 'failed' ? 'Try again' : label}
    </button>
  );
}
