// Checks that the app's text uses only the text styles in src/styles/typography.css
// (see src/styles/CLAUDE.md), and fails if it doesn't. `npm run build` runs it before
// Vite, so `npm start` does too.
//
// In src/, leaving out shadcn/ui's components/ui/, whose classes are the CLI's, it
// reports:
// - leading-* and tracking-* classes, Tailwind's own sizes such as text-xs and
//   text-sm, the sizes typography.css used to have, and raw sizes such as
//   text-[13px]
// - font, font-size, line-height and letter-spacing in a CSS file, and fontSize,
//   lineHeight and letterSpacing in an inline style
import { CheckReport } from './lib/checkReport.ts';
import { TextStyleCheck } from './lib/textStyleCheck.ts';

CheckReport.end('Text styles', TextStyleCheck.problems(), {
  advice: 'Give text one of the styles in src/styles/typography.css instead (see src/styles/CLAUDE.md).',
  passed: `all text uses the ${TextStyleCheck.styles().length} styles in src/styles/typography.css.`,
});
