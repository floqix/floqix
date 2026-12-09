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
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const colorsFile = path.join(src, 'styles', 'colors.css');
const shadcnTheme = path.join(src, 'index.css');
const ignored = [path.join(src, 'components', 'ui') + path.sep, colorsFile, shadcnTheme];

// The palette's names: each --color-<name> and --shadow-<name> in colors.css.
const palette = readFileSync(colorsFile, 'utf8');
const colors = [...palette.matchAll(/^\s*--color-([a-z0-9-]+):/gm)].map((match) => match[1]);
const shadows = [...palette.matchAll(/^\s*--shadow-([a-z0-9-]+):/gm)].map((match) => match[1]);

// shadcn/ui's colour names that the palette leaves alone.
const shadcnOnly = [...readFileSync(shadcnTheme, 'utf8').matchAll(/--color-([a-z0-9-]+):/g)]
  .map((match) => match[1])
  .filter((name) => !colors.includes(name));

const UTILITY = String.raw`(?:bg|text|border(?:-[xytrblse])?|outline|ring|ring-offset|inset-ring|fill|stroke|decoration|divide|caret|accent|shadow|inset-shadow|from|via|to)`;
const TAILWIND_COLORS =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe';
const either = (names: string[]) => names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');

const CHECKS: [RegExp, string][] = [
  [/#[0-9a-fA-F]{3,8}(?![\w-])/g, 'a hex colour'],
  [/\b(?:oklch|oklab|lch|lab|rgba?|hsla?|hwb|color|color-mix)\(/g, 'a colour function'],
  [new RegExp(String.raw`(?<![\w-])${UTILITY}-(?:white|black|(?:${TAILWIND_COLORS})-\d{2,3})(?![\w-])`, 'g'), "one of Tailwind's colours"],
  [new RegExp(String.raw`(?<![\w-])${UTILITY}-(?:${either(colors)})\/[\w.\[\]()%-]+`, 'g'), 'opacity on a palette colour'],
  [new RegExp(String.raw`(?<![\w-])${UTILITY}-\((?!--color-)[^)]*\)`, 'g'), 'a variable that is not a palette colour'],
];
if (shadcnOnly.length) {
  CHECKS.push([new RegExp(String.raw`(?<![\w-])${UTILITY}-(?:${either(shadcnOnly)})(?![\w-])`, 'g'), "a shadcn/ui colour the palette doesn't set"]);
}

// A named colour in a CSS value, or in a class's arbitrary value such as
// shadow-[0_0_0_2px_white]: the common ones, as whole words.
const NAMES = 'white|black|red|green|blue|gray|grey|silver|orange|yellow|purple|pink|brown|cyan|magenta|navy|teal|maroon|olive|lime|aqua|fuchsia';
const NAMED = new RegExp(String.raw`(?<![\w-])(?:${NAMES})(?![\w-])`, 'g');
// Tailwind writes a space in an arbitrary value as _, so _ separates words there.
CHECKS.push([new RegExp(String.raw`\[[^\]\s'"\x60]*?(?<![A-Za-z0-9-])(?:${NAMES})(?![A-Za-z0-9-])[^\]\s'"\x60]*\]`, 'g'), 'a named colour']);

// Comments may name a colour, so they're blanked first, keeping the lines where they
// were (as in check-text-styles.ts).
function withoutComments(text: string, file: string) {
  const blank = (match: string) => match.replace(/[^\n]/g, ' ');
  const blocks = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  return file.endsWith('.css') ? blocks : blocks.replace(/(^|[^:])\/\/.*$/gm, (match, before: string) => before + blank(match.slice(before.length)));
}

// The line a character offset falls on, counting from 1.
const lineOf = (text: string, index: number) => text.slice(0, index).split('\n').length;

const problems: string[] = [];
for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(jsx?|tsx?|css)$/.test(entry.name)) continue;
  const file = path.join(entry.parentPath, entry.name);
  if (ignored.some((skip) => file === skip || file.startsWith(skip))) continue;
  const where = path.relative(root, file).split(path.sep).join('/');
  let text = withoutComments(readFileSync(file, 'utf8'), file);
  // A mask only uses a colour's opacity, so a class that sets one, such as
  // [mask-image:linear-gradient(black,transparent)], is fine: blank it.
  text = text.replace(/\[(?:-webkit-)?mask(?:-image)?:[^\]\s'"\x60]*\]/g, (match) => match.replace(/[^\n]/g, ' '));
  if (file.endsWith('.css')) {
    // A mask only uses a colour's opacity, so its black is fine: blank its value.
    text = text.replace(/((?:-webkit-)?mask(?:-image)?\s*:)([^;{}]*)/g, (_match, property: string, value: string) => property + value.replace(/[^\n]/g, ' '));
    for (const declaration of text.matchAll(/(?<=[{;\s])([a-z-]+)\s*:([^;{}]*)/g)) {
      if (declaration[1].startsWith('--') && /^\s*var\(--color-[a-z0-9-]+\)\s*$/.test(declaration[2])) continue;
      for (const match of declaration[2].matchAll(NAMED)) {
        problems.push(`${where}:${lineOf(text, declaration.index + declaration[0].indexOf(declaration[2]) + match.index)}  ${match[0]} (a named colour)`);
      }
    }
  }
  for (const [pattern, what] of CHECKS) {
    for (const match of text.matchAll(pattern)) problems.push(`${where}:${lineOf(text, match.index)}  ${match[0]} (${what})`);
  }
}

if (problems.length) {
  console.error(
    `Colours: ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}. Use one of the colours in ` +
      'src/styles/colors.css instead, as a class such as text-muted-foreground or as var(--color-<name>) in CSS (see src/styles/CLAUDE.md).',
  );
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`Colours: all colour comes from the ${colors.length} colours and ${shadows.length} shadows in src/styles/colors.css.`);
