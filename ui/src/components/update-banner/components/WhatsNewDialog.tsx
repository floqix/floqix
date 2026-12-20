import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { AppUpdate } from '@/lib/bridge';

// What's in the version of the app the update banner offers (update), which its What's new
// opens (open): titled with its version, with the version you have and the day it came
// out under the title, then what its release's notes say changed, and Later, which
// closes it, and Update, which opens its release on GitHub to download the installer
// there, as the app doesn't install it itself yet, and closes it too. Notes that list no
// changes leave the list out.
//
// Its look is the app's popup (Dialog) at its wider size: "What's new" in 12px medium
// grey over the changes as a list in the reply's 14px text, and the buttons at its foot
// as ConfirmDialog has them, Update the main one.
interface WhatsNewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  update: AppUpdate;
}

export function WhatsNewDialog({ open, onOpenChange, update }: WhatsNewDialogProps) {
  const published = new Date(update.publishedAt);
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
      title={`Floqix ${update.version} is available`}
      description={
        date ? `You have ${update.runningVersion}. This version came out on ${date}.` : `You have ${update.runningVersion}.`
      }
      wide
    >
      {update.changes.length > 0 && (
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <p className="text-small font-medium text-muted-foreground">What's new</p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-body">
            {update.changes.map((change, index) => (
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
        <a href={update.url} onClick={handleUpdate} className={DIALOG_BUTTONS.primary}>
          Update
        </a>
      </div>
    </Dialog>
  );
}
