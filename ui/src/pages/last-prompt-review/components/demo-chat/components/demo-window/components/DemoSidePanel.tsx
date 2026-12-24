// A stand-in for the chat's side panel, 360px wide and empty, which takes its room from the
// chat as the app's does.
export function DemoSidePanel() {
  return (
    <aside aria-label="Side panel" className="flex w-[360px] shrink-0 flex-col border-l border-border px-4 pt-3">
      <p className="text-title">Side panel</p>
      <p className="mt-1 text-small-relaxed text-muted-foreground">Open to show the chat at a narrower width.</p>
    </aside>
  );
}
