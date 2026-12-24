
// The colours a part of a bar can take (its tone), by their names in the palette (see
// src/styles/colors.css), each as the class the part is filled with. A legend beside a
// bar can dot its figures with the same classes, so the two match.
export const METER_FILLS = {
  success: 'bg-success',
  caution: 'bg-caution',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  'accent-blue': 'bg-accent-blue',
  passive: 'bg-passive',
};

export type MeterTone = keyof typeof METER_FILLS;

// A bar, such as the Performance page's and Settings' Usage tab's, filled from the left
// by each of parts in turn: its share of total, in its colour (tone, see METER_FILLS).
// It's decorative, as its figures are written beside it, so screen readers skip it.
//
// Its look: a round-ended bar on a track of 6% near-black, 6px tall, or 4px thin. Each
// part's width moves over 500ms as it changes.
interface MeterBarProps {
  parts: { value: number; tone: MeterTone }[];
  total: number;
  thin?: boolean;
}

export function MeterBar({ parts, total, thin = false }: MeterBarProps) {
  return (
    <div aria-hidden="true" className={`flex w-full overflow-hidden rounded-full bg-meter-track ${thin ? 'h-1' : 'h-1.5'}`}>
      {parts.map((part, index) => (
        <div
          key={index}
          className={`h-full transition-[width] duration-500 ${parts.length === 1 ? 'rounded-full' : ''} ${METER_FILLS[part.tone]}`}
          style={{ width: `${total > 0 ? Math.min(100, Math.max(0, (100 * part.value) / total)) : 0}%` }}
        />
      ))}
    </div>
  );
}
