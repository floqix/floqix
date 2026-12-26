// Finds the text in the app's code and CSS that's styled with anything but the text styles
// in src/styles/typography.css (see check-text-styles.ts, which says what counts).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SourceFiles } from './sourceFiles.ts';

export class TextStyleCheck {
  private static readonly IGNORED = ['components/ui/', 'styles/typography.css', 'index.css'];

  private static readonly SIZES = 'xs|sm|base|lg|[2-9]?xl|nano|2xs|sm-md|md-sm|brand|heading-sm|heading-lg';
  private static readonly CLASS = new RegExp(
    String.raw`(?<![\w-])(leading-[\w.\[\]()/-]+|tracking-[\w.\[\]()/-]+|text-(?:${TextStyleCheck.SIZES})(?![\w-])|text-\[(?:length:)?\d[^\]]*\])`,
    'g',
  );
  private static readonly CSS_PROPERTY = /(?:^|[{;\s])(font|font-size|line-height|letter-spacing)\s*:/;
  private static readonly INLINE_STYLE = /\b(fontSize|lineHeight|letterSpacing)\s*:/;

  // Each place that sets text's size or spacing in another way, with what sets it there.
  static problems(): string[] {
    const problems: string[] = [];
    for (const { where, css, text } of SourceFiles.read(TextStyleCheck.IGNORED)) {
      text.split('\n').forEach((line, index) => {
        const at = `${where}:${index + 1}`;
        for (const match of line.matchAll(TextStyleCheck.CLASS)) problems.push(`${at}  ${match[1]}`);
        const property = css ? line.match(TextStyleCheck.CSS_PROPERTY) : line.match(TextStyleCheck.INLINE_STYLE);
        if (property) problems.push(`${at}  ${property[1]}`);
      });
    }
    return problems;
  }

  // The styles, by name: each --text-<name> in typography.css, but not a style's
  // own values, such as --text-<name>--line-height.
  static styles(): string[] {
    const typography = readFileSync(path.join(SourceFiles.SRC, 'styles', 'typography.css'), 'utf8');
    return [...typography.matchAll(/^\s*--text-([a-z0-9-]+):/gm)].map((match) => match[1]).filter((name) => !name.includes('--'));
  }
}
