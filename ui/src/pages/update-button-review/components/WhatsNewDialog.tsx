import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { UpdateSimulation } from '../lib/updateSimulation';

// What GitHub's notes for the new version list: the pull requests merged since the
// version before, by their titles.
const NOTES = [
  'Send the whole queue at once when you stop Claude',
  "Give each chat's claude the skills installed in its session",
  "Say that Claude loads a skill in the sessions it's installed in",
];

// What's in the new version, before you update to it: the popup the update button opens
// while a newer version waits (open), titled with the version, with the one you have
// and the day it came out under the title, then its release notes, a link to its
// release on GitHub, and Later, which closes it, and Update, which reports through
// onUpdate and closes it.
//
// Its look is the app's popup (Dialog) at its wider size, the notes in the reply's text,
// and the buttons at its foot as ConfirmDialog has them.
interface WhatsNewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
}

export function WhatsNewDialog({ open, onOpenChange, onUpdate }: WhatsNewDialogProps) {
  function handleUpdate() {
    onUpdate();
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Floqix ${UpdateSimulation.LATEST} is available`}
      description={`You have ${UpdateSimulation.INSTALLED}. This version came out on 18 December 2026.`}
      wide
    >
      <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <p className="text-small font-medium text-muted-foreground">What's new</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-reply">
          {NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <a
          href="https://github.com/floqix/floqix/releases"
          className="mr-auto pl-1 text-control text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover hover:decoration-link-hover-underline"
        >
          Release notes on GitHub
        </a>
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            Later
          </button>
        </DialogClose>
        <button type="button" onClick={handleUpdate} className={DIALOG_BUTTONS.primary}>
          Update
        </button>
      </div>
    </Dialog>
  );
}
