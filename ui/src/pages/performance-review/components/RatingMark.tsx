import { CheckCircle, DangerCircle, DangerTriangle } from '@mynaui/icons-react';
import type { Rating } from '@/pages/performance-review/lib/performanceRatings';

// Each rating's word, icon and the icon's colour: the green of what's done, the orange of
// what needs a look, and the red of what went wrong. Tailwind only finds class names
// written out in full.
const MARKS = {
  fine: { word: 'Fine', Icon: CheckCircle, tone: 'text-success' },
  look: { word: 'Worth a look', Icon: DangerTriangle, tone: 'text-warning' },
  problem: { word: 'A problem', Icon: DangerCircle, tone: 'text-destructive' },
};

// How a figure rates (rating): its icon in its colour, with its word beside it in grey, or
// the icon alone (iconOnly), its word then for screen readers only. Colour is never the
// only sign, as each rating's icon has its own shape.
//
// Its look: a 14px icon, or 18px (large), and 12px medium text, 4px apart.
interface RatingMarkProps {
  rating: Rating;
  iconOnly?: boolean;
  large?: boolean;
}

export function RatingMark({ rating, iconOnly = false, large = false }: RatingMarkProps) {
  const { word, Icon, tone } = MARKS[rating];
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-small font-medium text-muted-foreground">
      <Icon size={large ? 18 : 14} aria-hidden="true" className={`shrink-0 ${tone}`} />
      <span className={iconOnly ? 'sr-only' : ''}>{word}</span>
    </span>
  );
}
