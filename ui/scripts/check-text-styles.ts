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
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const typographyFile = path.join(src, 'styles', 'typography.css');
const ignored = [path.join(src, 'components', 'ui') + path.sep, typographyFile, path.join(src, 'index.css')];

const SIZES = 'xs|sm|base|lg|[2-9]?xl|nano|2xs|sm-md|md-sm|brand|heading-sm|heading-lg';
const CLASS = new RegExp(
  String.raw`(?<![\w-])(leading-[\w.\[\]()/-]+|tracking-[\w.\[\]()/-]+|text-(?:${SIZES})(?![\w-])|text-\[(?:length:)?\d[^\]]*\])`,
  'g',
);
const CSS_PROPERTY = /(?:^|[{;\s])(font|font-size|line-height|letter-spacing)\s*:/;
const INLINE_STYLE = /\b(fontSize|lineHeight|letterSpacing)\s*:/;

// Comments may name a class or a property, so they're blanked first, keeping the
// lines where they were.
function withoutComments(text: string, file: string) {
  const blank = (match: string) => match.replace(/[^\n]/g, ' ');
  const blocks = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  return file.endsWith('.css') ? blocks : blocks.replace(/(^|[^:])\/\/.*$/gm, (match, before: string) => before + blank(match.slice(before.length)));
}

const problems: string[] = [];
for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(jsx?|tsx?|css)$/.test(entry.name)) continue;
  const file = path.join(entry.parentPath, entry.name);
  if (ignored.some((skip) => file === skip || file.startsWith(skip))) continue;
  const where = path.relative(root, file).split(path.sep).join('/');
  withoutComments(readFileSync(file, 'utf8'), file)
    .split('\n')
    .forEach((line, index) => {
      const at = `${where}:${index + 1}`;
      for (const match of line.matchAll(CLASS)) problems.push(`${at}  ${match[1]}`);
      const property = file.endsWith('.css') ? line.match(CSS_PROPERTY) : line.match(INLINE_STYLE);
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
