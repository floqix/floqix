
// The colours a part of a bar can take (its tone), by their names in the palette (see
// src/styles/colors.css), each as the class the part is filled with. A legend beside a
// bar can dot its figures with the same classes, so the two match.
export const METER_FILLS = {
  success: 'bg-success',
  caution: 'bg-caution',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  'accent-blue': 'bg-accent-blue',
  primary: 'bg-primary',
  passive: 'bg-passive',
};

export type MeterTone = keyof typeof METER_FILLS;

// How tall a bar is, by its size.
const HEIGHTS = { small: 'h-1', medium: 'h-1.5', large: 'h-2' };

// A bar, such as the Performance page's and Settings' Usage tab's, filled from the left
// by each of parts in turn: its share of total, in its colour (tone, see METER_FILLS).
// It's decorative, as its figures are written beside it, so screen readers skip it.
//
// Its look: a round-ended bar on a track of 6% near-black, 6px tall, or 4px small, or 8px
// large. A large one's parts are 2px apart, and each is at least 4px wide while there's
// any of it, so a small one still shows. Each part's width moves over 500ms as it
// changes, or at once with reduced motion.
interface MeterBarProps {
  parts: { value: number; tone: MeterTone }[];
  total: number;
  size?: keyof typeof HEIGHTS;
}

export function MeterBar({ parts, total, size = 'medium' }: MeterBarProps) {
  const large = size === 'large';

  // Whether there's any of the parts before the one at index, which it then keeps clear of.
  function follows(index: number) {
    return parts.slice(0, index).some((part) => part.value > 0);
  }

  return (
    <div aria-hidden="true" className={`flex w-full overflow-hidden rounded-full bg-meter-track ${HEIGHTS[size]}`}>
      {parts.map((part, index) => (
        <div
          key={index}
          className={[
            'h-full transition-[width] duration-500 motion-reduce:transition-none',
            parts.length === 1 ? 'rounded-full' : '',
            large && part.value > 0 ? 'min-w-1' : '',
            large && follows(index) ? 'ml-0.5' : '',
            METER_FILLS[part.tone],
          ].join(' ')}
          style={{ width: `${total > 0 ? Math.min(100, Math.max(0, (100 * part.value) / total)) : 0}%` }}
        />
      ))}
    </div>
  );
}
