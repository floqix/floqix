// The card beside the turn minimap for the tick under the pointer: the turn's message,
// on one line, and the start of Claude's reply under it, on up to three. It's a 320px
// card of light grey (secondary) with 12px corners, a faint 2% edge (border-overlay)
// and a soft shadow (shadow-popover), its right edge 18px left of the minimap and its
// middle level with the tick, kept 4rem from the minimap's ends. The message is 14px,
// medium weight, near-black; the reply 12px, grey, 6px under it. It appears and goes at
// once, and takes no pointer.
//
// top is the tick's place in the minimap, in px.
interface TurnPreviewProps {
  top: number;
  title: string;
  detail: string;
}

export function TurnPreview({ top, title, detail }: TurnPreviewProps) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute right-full z-20 mr-3 w-80 -translate-x-1.5 -translate-y-1/2 rounded-xl border border-border-overlay bg-secondary px-3.5 py-3 shadow-popover"
      style={{ top: `clamp(4rem, ${top}px, calc(100% - 4rem))` }}
    >
      <strong className="line-clamp-1 text-title font-medium text-foreground">{title}</strong>
      {detail && <p className="mt-1.5 line-clamp-3 text-small-relaxed text-muted-foreground">{detail}</p>}
    </div>
  );
}
