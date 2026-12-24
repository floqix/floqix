import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { UpdateButton } from '@/components/UpdateButton';
import type { AppRelease } from '@/lib/bridge';

// What's in the version of the app the update banner offers (release), which its What's
// new opens (open): titled with its version, with the version you have (running) and the
// day it was released under the title, then what its release's notes say changed, and
// Later, which closes it, and Update (UpdateButton), which installs the version in place
// of the one running where this copy can, and opens its release on GitHub otherwise, and
// closes it either way. While the version downloads, or once it's ready, Update says so,
// as the banner's does. Notes that list no changes leave the list out.
//
// Its look is the app's dialog (Dialog) at its wider size: "What's new" in 12px medium
// grey over the changes as a list in the reply's 14px text, and the buttons at its foot
// as ConfirmDialog has them, Update the main one.
interface WhatsNewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  release: AppRelease;
  running: string;
}

export function WhatsNewDialog({ open, onOpenChange, release, running }: WhatsNewDialogProps) {
  const published = new Date(release.publishedAt);
  const date = Number.isNaN(published.getTime())
    ? null
    : published.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  function handleUpdate() {
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Floqix ${release.version} is available`}
      description={date ? `You have ${running}. This version was released on ${date}.` : `You have ${running}.`}
      wide
    >
      {release.changes.length > 0 && (
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <p className="text-small font-medium text-muted-foreground">What's new</p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-body">
            {release.changes.map((change, index) => (
              <li key={`${index}:${change}`}>{change}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            Later
          </button>
        </DialogClose>
        <UpdateButton release={release} label="Update" size="regular" emphasis="primary" onChosen={handleUpdate} />
      </div>
    </Dialog>
  );
}
