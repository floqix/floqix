// Finds the colours in the app's code and CSS that don't come from the palette, in
// src/styles/colors.css (see check-colors.ts, which says what counts as one).
import { SourceFiles } from './sourceFiles.ts';
import { Palette } from './palette.ts';

export class ColorCheck {
  private static readonly IGNORED = ['components/ui/', 'styles/colors.css', 'index.css'];

  private static readonly UTILITY = String.raw`(?:bg|text|border(?:-[xytrblse])?|outline|ring|ring-offset|inset-ring|fill|stroke|decoration|divide|caret|accent|shadow|inset-shadow|from|via|to)`;
  private static readonly TAILWIND_COLORS =
    'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe';

  // A named colour in a CSS value, or in a class's arbitrary value such as
  // shadow-[0_0_0_2px_white]: the common ones, as whole words.
  private static readonly NAMES = 'white|black|red|green|blue|gray|grey|silver|orange|yellow|purple|pink|brown|cyan|magenta|navy|teal|maroon|olive|lime|aqua|fuchsia';
  private static readonly NAMED = new RegExp(String.raw`(?<![\w-])(?:${ColorCheck.NAMES})(?![\w-])`, 'g');

  // What each kind of colour that isn't the palette's looks like, and what it's called.
  private static readonly CHECKS: [RegExp, string][] = [
    [/#[0-9a-fA-F]{3,8}(?![\w-])/g, 'a hex colour'],
    [/\b(?:oklch|oklab|lch|lab|rgba?|hsla?|hwb|color|color-mix)\(/g, 'a colour function'],
    [new RegExp(String.raw`(?<![\w-])${ColorCheck.UTILITY}-(?:white|black|(?:${ColorCheck.TAILWIND_COLORS})-\d{2,3})(?![\w-])`, 'g'), "one of Tailwind's colours"],
    [new RegExp(String.raw`(?<![\w-])${ColorCheck.UTILITY}-(?:${ColorCheck.either(Palette.COLORS)})\/[\w.\[\]()%-]+`, 'g'), 'opacity on a palette colour'],
    [new RegExp(String.raw`(?<![\w-])${ColorCheck.UTILITY}-\((?!--color-)[^)]*\)`, 'g'), 'a variable that is not a palette colour'],
    ...ColorCheck.shadcnChecks(),
    // Tailwind writes a space in an arbitrary value as _, so _ separates words there.
    [new RegExp(String.raw`\[[^\]\s'"\x60]*?(?<![A-Za-z0-9-])(?:${ColorCheck.NAMES})(?![A-Za-z0-9-])[^\]\s'"\x60]*\]`, 'g'), 'a named colour'],
  ];

  // Each such colour in the app, as where it is, what's written there and what it is.
  static problems(): string[] {
    const problems: string[] = [];
    for (const file of SourceFiles.read(ColorCheck.IGNORED)) {
      const text = ColorCheck.withoutMasks(file.text, file.css);
      if (file.css) problems.push(...ColorCheck.namedColorsInCss(file.where, text));
      for (const [pattern, what] of ColorCheck.CHECKS) {
        for (const match of text.matchAll(pattern)) problems.push(`${file.where}:${ColorCheck.lineOf(text, match.index)}  ${match[0]} (${what})`);
      }
    }
    return problems;
  }

  // The check for shadcn/ui's colours that the palette doesn't set, or none when it sets
  // them all.
  private static shadcnChecks(): [RegExp, string][] {
    if (!Palette.SHADCN_ONLY.length) return [];
    return [[new RegExp(String.raw`(?<![\w-])${ColorCheck.UTILITY}-(?:${ColorCheck.either(Palette.SHADCN_ONLY)})(?![\w-])`, 'g'), "a shadcn/ui colour the palette doesn't set"]];
  }

  // names as a part of a pattern that matches any of them.
  private static either(names: string[]) {
    return names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  }

  // The line a character offset falls on, counting from 1.
  private static lineOf(text: string, index: number) {
    return text.slice(0, index).split('\n').length;
  }

  // text, a file's, with each mask blanked, keeping the lines where they were, as a mask
  // only uses a colour's opacity, so its black is fine: a class that sets one, such as
  // [mask-image:linear-gradient(black,transparent)], and in CSS (css), a mask's value.
  private static withoutMasks(text: string, css: boolean) {
    const classes = text.replace(/\[(?:-webkit-)?mask(?:-image)?:[^\]\s'"\x60]*\]/g, SourceFiles.blank);
    if (!css) return classes;
    return classes.replace(/((?:-webkit-)?mask(?:-image)?\s*:)([^;{}]*)/g, (_match, property: string, value: string) => property + SourceFiles.blank(value));
  }

  // Each named colour in a value in text, the CSS of the file at where, as a problem, but in
  // a variable whose value is a palette colour and nothing else.
  private static namedColorsInCss(where: string, text: string) {
    const found: string[] = [];
    for (const declaration of text.matchAll(/(?<=[{;\s])([a-z-]+)\s*:([^;{}]*)/g)) {
      if (declaration[1].startsWith('--') && /^\s*var\(--color-[a-z0-9-]+\)\s*$/.test(declaration[2])) continue;
      for (const match of declaration[2].matchAll(ColorCheck.NAMED)) {
        found.push(`${where}:${ColorCheck.lineOf(text, declaration.index + declaration[0].indexOf(declaration[2]) + match.index)}  ${match[0]} (a named colour)`);
      }
    }
    return found;
  }
}
