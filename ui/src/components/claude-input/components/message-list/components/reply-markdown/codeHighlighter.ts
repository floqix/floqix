// Adapted from the reference design's syntax highlighting for its chat; see
// THIRD_PARTY_NOTICES.md. Modified from the original: only the plugin that highlights
// code in a finished reply, without its streaming session or the token tree it builds for
// its other Markdown renderer.

import { isSupportedLanguage } from '@pierre/highlights';
import { createHighlightsPlugin } from '@pierre/words/highlights';

// Words' syntax highlighting plugin, as createHighlightsPlugin makes one.
type CodeHighlighterPlugin = ReturnType<typeof createHighlightsPlugin>;

export class CodeHighlighter {
  // Language identifiers that name a language by another of its names...
  private static readonly ALIASES: Record<string, string> = { console: 'bash', udiff: 'diff' };
  // ...and ones that mean plain text, which is drawn without highlighting.
  private static readonly PLAIN = new Set(['ansi', 'text', 'plain', 'txt', 'plaintext', 'log']);
  // Longer code is drawn plain, rather than hold up the reply while it's highlighted.
  private static readonly MAX_CHARS = 1_000_000;

  // The syntax theme: which colour each kind of token takes. Each colour is a CSS
  // variable (--reply-code-keyword and so on), which ReplyMarkdown.css sets to the light
  // theme's terminal colours. A token this leaves out keeps the code's own colour;
  // comments are also italic.
  private static readonly THEME: NonNullable<Parameters<typeof createHighlightsPlugin>[0]['theme']> = {
    name: 'reply',
    appearance: 'light',
    cssVariables: { prefix: '--reply-code-' },
    style: {
      syntax: {
        keyword: 'keyword',
        boolean: 'keyword',
        'constant.builtin': 'keyword',
        tag: 'keyword',
        selector: 'keyword',
        string: 'string',
        'diff.plus': 'string',
        number: 'number',
        constant: 'number',
        'punctuation.list_marker': 'number',
        function: 'title',
        title: 'title',
        type: 'type',
        constructor: 'type',
        namespace: 'type',
        'tag.component.jsx': 'type',
        variable: 'variable',
        property: 'variable',
        attribute: 'variable',
        'selector.class': 'variable',
        'selector.id': 'variable',
        'selector.pseudo': 'variable',
        'diff.minus': 'variable',
        comment: { color: 'comment', font_style: 'italic' },
        emphasis: { font_style: 'italic' },
        'emphasis.strong': { font_weight: 600 },
      },
    },
  };

  private static readonly highlights = createHighlightsPlugin({ theme: CodeHighlighter.THEME });

  // Words' code plugin for Claude's replies (@pierre/highlights, through Words' own
  // highlights plugin): highlights each code block in the language its fence names, or
  // returns null to leave it plain, as for a language it doesn't know. A block it fails
  // on is left plain too, and the console says why.
  static readonly plugin: CodeHighlighterPlugin = {
    highlight(options) {
      if (options.code.length > CodeHighlighter.MAX_CHARS) return null;
      try {
        return CodeHighlighter.highlights.highlight({ ...options, language: CodeHighlighter.languageOf(options.language) });
      } catch (error) {
        console.warn(`Couldn't highlight this ${options.language} code:`, error);
        return null;
      }
    },
  };

  // The language that a code block's language identifier names, or '' for code to draw
  // plain.
  private static languageOf(identifier: string) {
    const name = identifier.toLowerCase();
    const language = CodeHighlighter.ALIASES[name] ?? name;
    return !CodeHighlighter.PLAIN.has(language) && isSupportedLanguage(language) ? language : '';
  }
}
