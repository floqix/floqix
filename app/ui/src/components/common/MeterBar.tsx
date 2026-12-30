import type { MeterSize } from '@/components/common/lib/meter-size/meterSize';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import type { MeterTone } from '@/components/common/lib/meter-tone/meterTone';

// A bar, such as the Performance page's and Settings' Usage tab's, filled from the left
// by each of parts in turn: its share of total, in its colour (tone, see MeterTone).
// It's decorative, as its figures are written beside it, so screen readers skip it.
//
// Its look: a round-ended bar on a track of 6% near-black, 6px tall, or 4px small, or 8px
// large (size, see MeterSize). A large one's parts are 2px apart, and each is at least 4px
// wide while there's any of it, so a small one still shows. One there's none of takes no gap
// either, so the others fill the bar to its end. Each part's width moves over 500ms as it
// changes, or at once with reduced motion.
interface MeterBarProps {
  parts: { value: number; tone: MeterTone }[];
  total: number;
  size?: MeterSize;
}

export function MeterBar({ parts, total, size = MeterSizes.MEDIUM }: MeterBarProps) {
  // Whether there's any of the part at index, and of the parts before it, which a large bar
  // keeps it clear of.
  function follows(index: number) {
    return parts[index].value > 0 && parts.slice(0, index).some((part) => part.value > 0);
  }

  return (
    <div aria-hidden="true" className={`flex w-full overflow-hidden rounded-full bg-meter-track ${size.heightClass}`}>
      {parts.map((part, index) => (
        <div
          key={index}
          className={[
            'h-full transition-[width] duration-500 motion-reduce:transition-none',
            parts.length === 1 ? 'rounded-full' : '',
            part.value > 0 ? size.partMinWidthClass : '',
            follows(index) ? size.partGapClass : '',
            part.tone.fillClass,
          ].join(' ')}
          style={{ width: `${total > 0 ? Math.min(100, Math.max(0, (100 * part.value) / total)) : 0}%` }}
        />
      ))}
    </div>
  );
}
