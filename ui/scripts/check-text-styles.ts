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
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SourceFiles } from './lib/sourceFiles.ts';

const typographyFile = path.join(SourceFiles.SRC, 'styles', 'typography.css');
const ignored = ['components/ui/', 'styles/typography.css', 'index.css'];

const SIZES = 'xs|sm|base|lg|[2-9]?xl|nano|2xs|sm-md|md-sm|brand|heading-sm|heading-lg';
const CLASS = new RegExp(
  String.raw`(?<![\w-])(leading-[\w.\[\]()/-]+|tracking-[\w.\[\]()/-]+|text-(?:${SIZES})(?![\w-])|text-\[(?:length:)?\d[^\]]*\])`,
  'g',
);
const CSS_PROPERTY = /(?:^|[{;\s])(font|font-size|line-height|letter-spacing)\s*:/;
const INLINE_STYLE = /\b(fontSize|lineHeight|letterSpacing)\s*:/;

const problems: string[] = [];
for (const { where, css, text } of SourceFiles.read(ignored)) {
  text.split('\n').forEach((line, index) => {
    const at = `${where}:${index + 1}`;
    for (const match of line.matchAll(CLASS)) problems.push(`${at}  ${match[1]}`);
    const property = css ? line.match(CSS_PROPERTY) : line.match(INLINE_STYLE);
    if (property) problems.push(`${at}  ${property[1]}`);
  });
}

// The styles, by name, to count them: each --text-<name> in typography.css, but not a
// style's own values, such as --text-<name>--line-height.
const styles = [...readFileSync(typographyFile, 'utf8').matchAll(/^\s*--text-([a-z0-9-]+):/gm)]
  .map((match) => match[1])
  .filter((name) => !name.includes('--'));

if (problems.length) {
  console.error(
    `Text styles: ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}. Give text one of the styles in ` +
      'src/styles/typography.css instead (see src/styles/CLAUDE.md).',
  );
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`Text styles: all text uses the ${styles.length} styles in src/styles/typography.css.`);
