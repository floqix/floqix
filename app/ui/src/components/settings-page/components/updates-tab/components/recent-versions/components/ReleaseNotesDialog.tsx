import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { UpdateButton } from '@/components/UpdateButton';
import type { AppRelease } from '@/lib/bridge';

// What's in a recent version (release), open while open is set, as the update banner's
// What's new shows the version it offers (see WhatsNewDialog): "What's in Floqix 1.3.0",
// with the day it was released under it, when GitHub says, then what its release's notes
// say changed, and Close. A version older than the one running (older) has Go back too,
// which asks first (onGoBack), and a newer one Update (UpdateButton), which installs it
// in place of the one running where this copy can, opens its release on GitHub otherwise,
// and closes it either way; the one running (mine) has neither. While the version is on
// its way to being installed (installing), that button says how far that has come, as
// Update does. Notes that list no changes leave the list out.
//
// Its look is WhatsNewDialog's: the app's dialog at its wider size, "What's new" in 12px
// medium grey over the changes as a list in the reply's 14px text, and the buttons at its
// foot, Go back or Update the main one.
interface ReleaseNotesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  release: AppRelease;
  mine: boolean;
  older: boolean;
  installing: boolean;
  onGoBack: () => void;
}

export function ReleaseNotesDialog({ open, onOpenChange, release, mine, older, installing, onGoBack }: ReleaseNotesDialogProps) {
  const published = new Date(release.publishedAt);
  const description = Number.isNaN(published.getTime())
    ? undefined
    : `Released on ${published.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.`;

  function handleGoBack() {
    onGoBack();
  }

  function handleUpdate() {
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={`What's in Floqix ${release.version}`} description={description} wide>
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
            Close
          </button>
        </DialogClose>
        {!mine &&
          (older && !installing ? (
            <button type="button" onClick={handleGoBack} className={DIALOG_BUTTONS.primary}>
              Go back
            </button>
          ) : (
            <UpdateButton release={release} label={older ? 'Go back' : 'Update'} size="regular" emphasis="primary" onChosen={handleUpdate} />
          ))}
      </div>
    </Dialog>
  );
}
