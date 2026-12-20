import type { ReactNode } from 'react';

// The bottom of a chat at the bottom of the window, for a demo's card to sit where the
// permission prompt does: the window's grey edge around the chat's panel, the end of a
// short exchange, fading out at the top as if it went on above, and the card (children)
// docked where the text box is, in the chat's column, 768px at most, 12px above the
// panel's edge, which is 8px above the window's. So there's as little room under the card
// as in the app.
interface ChatFrameProps {
  children: ReactNode;
}

export function ChatFrame({ children }: ChatFrameProps) {
  return (
    <div className="flex h-[480px] flex-col rounded-[10px] border border-border bg-sidebar px-2 pt-2 pb-2">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 [mask-image:linear-gradient(to_bottom,transparent,black_72px)]">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-6">
            <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply text-foreground">
              Note in CLAUDE.md that the tests must pass before every push, then run them.
            </p>
            <p className="text-reply text-foreground">I'll add that under Commits and pushes, then run the tests.</p>
          </div>
        </div>
        <div className="shrink-0 px-4 pb-3">
          <div className="mx-auto w-full max-w-3xl">{children}</div>
        </div>
      </div>
    </div>
  );
}
