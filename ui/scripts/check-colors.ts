// Checks that the app's colours all come from src/styles/colors.css (see
// src/styles/CLAUDE.md), and fails if one doesn't. `npm run build` runs it before Vite,
// so `npm start` does too.
//
// In src/, leaving out colors.css itself and the files shadcn/ui's CLI wrote
// (index.css and components/ui/), it reports:
// - a colour written out: a hex value such as #9d0006, a colour function such as
//   oklch(), rgb() or color-mix(), or a named colour such as white in a CSS value or
//   a class's arbitrary value, except in a mask, in CSS or in a class such as
//   [mask-image:...], which only uses a colour's opacity
// - one of Tailwind's own colours, such as bg-white or text-neutral-500
// - opacity on a palette colour, such as bg-destructive/12
// - a colour utility that reads a variable other than a palette colour, such as
//   bg-(--fill)
// - one of shadcn/ui's colour names that colors.css doesn't set, such as
//   text-card-foreground, which would draw shadcn's colour instead of ours
import { CheckReport } from './lib/checkReport.ts';
import { ColorCheck } from './lib/colorCheck.ts';
import { Palette } from './lib/palette.ts';

CheckReport.end('Colours', ColorCheck.problems(), {
  advice:
    'Use one of the colours in src/styles/colors.css instead, as a class such as text-muted-foreground or as ' +
    'var(--color-<name>) in CSS (see src/styles/CLAUDE.md).',
  passed: `all colour comes from the ${Palette.COLORS.length} colours and ${Palette.SHADOWS.length} shadows in src/styles/colors.css.`,
});
