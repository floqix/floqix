// Adapted from the reference design's confirmation for rolling a conversation back to
// before one of its turns; see THIRD_PARTY_NOTICES.md. Modified from the original: the
// files are restored from the checkpoints claude keeps of them, so the list names each
// file without saying how it changes, and the words say what those checkpoints leave out,
// changes made by commands; and nothing is said of commits.

import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { RollbackPreview } from '@/lib/bridge';

// What the dialog says while it waits to hear which files would be restored, and to
// screen readers while the rollback is under way.
const CHECKING = 'Checking which files this would restore…';
const ROLLING_BACK = 'Rolling back…';

// The confirmation for a chat's Roll back (see RollbackButton), open while open is set,
// which says what the rollback costs: the agent forgets the exchange and all after it,
// rather than only hiding it. Once the main process has said what it would do to the
// files (preview, undefined until then, while the Roll back button is disabled), it lists
// the files that would be restored, or says why none can be, and that they're left as
// they are, so only the conversation is rolled back. Roll back calls onConfirm; while
// it's under way (busy), the dialog stays, its buttons disabled, and when it couldn't
// happen, it says why (error). Cancel, the ✕ or Escape close it through
// onOpenChange(false).
//
// Its look (see ConfirmDialog for the dialog): "Roll back to this point?", a first line
// in 12px near-black, medium, and under it, 4px down, the rest in 12px grey. The files
// are listed under that, each on a line of its own, 12px, in monospace at 80% of
// near-black, truncated with an ellipsis when too long, with the path in full when you
// point at it, the list scrolling once it's taller than 160px.
interface RollbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preview: RollbackPreview | undefined;
  busy: boolean;
  error: string | undefined;
  onConfirm: () => void;
}

export function RollbackDialog({ open, onOpenChange, preview, busy, error, onConfirm }: RollbackDialogProps) {
  const files = preview?.files;
  const restores = files !== undefined && files.length > 0;
  let detail: string;
  if (!preview) {
    detail = CHECKING;
  } else if (files) {
    const changing = files.length === 0 ? 'No files have changed since then.' : `${files.length} ${files.length === 1 ? 'file' : 'files'} will change.`;
    detail = `${changing} Changes made by commands it ran stay as they are. This cannot be undone.`;
  } else {
    detail = `Files can't be restored: ${preview.unavailable.replace(/\.$/, '')}. Its memory of the conversation is discarded up to this point, so it will not know about anything you or it said later. Files it already changed are left exactly as they are; only the conversation is rolled back. This cannot be undone.`;
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Roll back to this point?"
      description={
        <>
          <span className="block text-small font-medium text-foreground">
            {restores
              ? 'The agent will forget this exchange and everything after it, and the files it changed go back to how they were before it.'
              : 'The agent will forget this exchange and everything after it.'}
          </span>
          <span className="mt-1 block text-small text-muted-foreground">{detail}</span>
        </>
      }
      confirmLabel="Roll back"
      onConfirm={onConfirm}
      busy={busy}
      busyLabel={ROLLING_BACK}
      confirmDisabled={!preview}
      error={error}
    >
      {restores && (
        <ul aria-label="Files that will change" className="max-h-40 overflow-y-auto rounded-md py-1 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          {files.map((file) => (
            <li key={file} className="flex items-center gap-2 px-2.5 py-1 text-small">
              <span className="min-w-0 flex-1 truncate font-mono text-path-name" title={file}>
                {file}
              </span>
            </li>
          ))}
        </ul>
      )}
    </ConfirmDialog>
  );
}
