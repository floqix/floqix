import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { DemoPreview } from '../../../lib/interfaces/DemoPreview';

// A preview Claude made in the chat (preview), on a card of its own in the side panel's
// list, as a pull request has one: a small live picture of the page, its title, when
// Claude made it, as the chat writes a time (see ChatTime), and the file it's in; then a
// button that opens it, saying where (action), and a line on where it's open now, if
// anywhere (note). A click on the picture opens it too (onOpen).
//
// Its look: a pull request's card, white with the hairline and 10px corners, 12px in; the
// picture 112 by 70px, the page drawn at a tenth of 1120 by 700px, with the hairline and
// 6px corners, taking no clicks of its own; the title in 13px medium, wrapping onto a
// second line rather than cut short, the lines under it in 11px grey, the file in the
// mono font, the note in green; then the app's small grey button.
interface PreviewCardProps {
  preview: DemoPreview;
  action: string;
  note?: string;
  onOpen: () => void;
}

export function PreviewCard({ preview, action, note, onOpen }: PreviewCardProps) {
  function handleOpen() {
    onOpen();
  }

  return (
    <div className="flex gap-3 rounded-[10px] border border-border bg-card p-3">
      <div onClick={handleOpen} className="relative h-[70px] w-[112px] shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-card">
        <iframe
          title={`A picture of ${preview.title}`}
          srcDoc={preview.html}
          sandbox="allow-scripts"
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[700px] w-[1120px] origin-top-left scale-[0.1] border-0"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-control font-medium wrap-break-word text-foreground">{preview.title}</p>
        <p className="text-caption text-muted-foreground tabular-nums">Mockup · {ChatTime.format(preview.reportedAt)}</p>
        <p className="truncate font-mono text-caption text-muted-foreground">{preview.file}</p>
        {note ? <p className="text-caption text-success">{note}</p> : null}
        <div className="mt-1.5 flex items-center gap-1">
          <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}
