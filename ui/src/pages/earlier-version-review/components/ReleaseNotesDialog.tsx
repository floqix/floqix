import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { DemoRelease } from '../lib/DemoRelease';

// What's in a release (release), open while open is set, as WhatsNewDialog shows the
// version the banner offers: its title (title) and the line under it (description),
// then what its notes say changed, then the button that closes it (closeLabel) and,
// when the demo gives one, its main button (actionLabel), such as Update or Go back,
// which calls onAction and closes it too.
//
// Its look is WhatsNewDialog's: the app's popup at its wider size, "What's new" in 12px
// medium grey over the changes as a list in 14px, and the buttons at its foot, the
// demo's the main one.
interface ReleaseNotesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  release: DemoRelease;
  closeLabel: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ReleaseNotesDialog({
  open,
  onOpenChange,
  title,
  description,
  release,
  closeLabel,
  actionLabel,
  onAction,
}: ReleaseNotesDialogProps) {
  function handleAction() {
    onOpenChange(false);
    onAction?.();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description={description} wide>
      <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <p className="text-small font-medium text-muted-foreground">What's new</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-body">
          {release.changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            {closeLabel}
          </button>
        </DialogClose>
        {actionLabel && (
          <button type="button" onClick={handleAction} className={DIALOG_BUTTONS.primary}>
            {actionLabel}
          </button>
        )}
      </div>
    </Dialog>
  );
}
