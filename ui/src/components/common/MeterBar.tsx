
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

// How tall a bar is, by its size, and how far apart a large one's parts are.
const SIZES = { small: 'h-1', medium: 'h-1.5', large: 'h-2 gap-0.5' };

// A bar, such as the Performance page's and Settings' Usage tab's, filled from the left
// by each of parts in turn: its share of total, in its colour (tone, see METER_FILLS).
// It's a picture of figures written beside it, so screen readers skip it.
//
// Its look: a round-ended bar on a track of 6% near-black, 6px tall, or 4px small, or 8px
// large, its parts then 2px apart. Each part's width moves over 500ms as it changes, or at
// once with less motion.
interface MeterBarProps {
  parts: { value: number; tone: MeterTone }[];
  total: number;
  size?: keyof typeof SIZES;
}

export function MeterBar({ parts, total, size = 'medium' }: MeterBarProps) {
  return (
    <div aria-hidden="true" className={`flex w-full overflow-hidden rounded-full bg-meter-track ${SIZES[size]}`}>
      {parts.map((part, index) => (
        <div
          key={index}
          className={`h-full transition-[width] duration-500 motion-reduce:transition-none ${parts.length === 1 ? 'rounded-full' : ''} ${METER_FILLS[part.tone]}`}
          style={{ width: `${total > 0 ? Math.min(100, Math.max(0, (100 * part.value) / total)) : 0}%` }}
        />
      ))}
    </div>
  );
}
