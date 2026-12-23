import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';

// The chat beside the side panel in a demo, still: your message, how long Claude worked
// on it, and its reply; then the text box, with the model and the context meter. Drawn
// with the chat's own text styles and bubble (see UserMessage and WorkedFor), 32px in.
export function ChatColumn() {
  return (
    <div className="flex min-w-0 flex-1 flex-col select-none">
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-8 pt-12 pb-4">
        <div className="flex flex-col items-end">
          <div className="max-w-[min(78%,560px)] rounded-[10px] bg-secondary px-3 py-2.5 text-reply text-foreground">
            <p>Commit it and open a pull request</p>
          </div>
        </div>
        <p className="flex h-7 items-center gap-1 text-label text-chat-muted">
          Worked for <span className="tabular-nums">48s</span>
        </p>
        <p className="text-reply text-foreground">Done: three commits on fix-upload-race, and pull request #42 into main.</p>
      </div>
      <div className="px-4 pb-4">
        <div className="rounded-2xl border bg-card">
          <p className="mx-3 mt-3 px-4 py-2 text-prompt text-muted-foreground">Reply to Claude…</p>
          <div className="flex items-center justify-end gap-1.5 px-3 pb-3">
            <span className="text-small text-muted-foreground">Opus 5.5</span>
            <ContextMeter context={{ used: 46_400, window: 200_000 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
