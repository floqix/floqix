import { memo, type MouseEvent } from 'react';
import { Markdown, defaultUrlTransform, type Components, type PluginConfig } from '@pierre/words/react';
import { CodeHighlighter } from './lib/codeHighlighter';
import { DiffRenderer } from './lib/diffRenderer';

// Words' hooks take and return HTML. This one puts each table in a frame that scrolls
// sideways when the table is too wide, so the table itself can fill the frame's width.
const COMPONENTS: Components = {
  table: (html) => `<div data-reply-table="">${html}</div>`,
};

// Adds syntax highlighting to code blocks (see CodeHighlighter.plugin), and draws a diff
// as the app draws a change Claude made to a file (see DiffRenderer.renderer). One object
// for every reply: Words reads the text again whenever its plugins change.
const PLUGINS: PluginConfig = { code: CodeHighlighter.plugin, renderers: [DiffRenderer.renderer] };

// A link to a file or folder that Words would drop, as it drops a link whose target
// starts like a scheme other than a web or mail one: a Windows path, such as
// C:\notes.txt, a file: URL, or a file's name and a line, such as notes.ts:12.
const DROPPED_FILE_LINK = /^(?:[a-z]:|file:|[^:/?#]+\.[^:/?#]+:\d)/iu;

// Keeps a link to a file or folder that Words would drop (see DROPPED_FILE_LINK) as a
// relative link, behind ./, which Words lets through. Opening it takes the ./ off again
// (see fileLinks.main.ts). Words checks every other link and image as it would without
// this.
function keepFileLinks(url: string, key: 'href' | 'src') {
  return key === 'href' && !defaultUrlTransform(url) && DROPPED_FILE_LINK.test(url) ? `./${url}` : url;
}

// Whether a link's target, as the reply wrote it, is a file or folder: not a URL, which
// starts with its scheme, such as https: or mailto:, and not a place in the reply itself,
// such as a footnote (#...).
function isFileLink(href: string) {
  return !href.startsWith('#') && !/^[a-z][a-z\d+.-]+:/iu.test(href);
}

// The file or folder a click (event) on a link in a reply goes to, as the reply wrote it,
// when it's a left or middle click on a link to one; undefined for any other click.
function clickedFileLink(event: MouseEvent<HTMLDivElement>) {
  if (event.button !== 0 && event.button !== 1) return undefined;
  if (!(event.target instanceof Element)) return undefined;
  const href = event.target.closest('a[href]')?.getAttribute('href');
  return typeof href === 'string' && isFileLink(href) ? href : undefined;
}

// One of Claude's replies, drawn from its Markdown by Words (@pierre/words): headings,
// lists, tables, quotes, code and links. A reply arrives whole for now, so Words draws
// it once (static mode). Code blocks show their language and no line numbers, with syntax
// highlighting, and have no copy button yet. A diff, as the user asked, has a green or
// red band on each line it adds or removes. The look is in ReplyMarkdown.css, beside this
// file (src/styles/app.css imports it), and main.ts opens web links in the browser. A
// summary of Claude's thinking (tone="thinking", in ThinkingStep) is in the chat's grey
// rather than near-black.
//
// As the user asked, a link to a folder opens it in the system's file manager, and one
// to a file opens the file, from cwd, the folder Claude works in, when the link's path
// is relative (see ReplyMarkdown.main.ts).
//
// Drawn again only when its text or folder changes: Words checks its text again each
// time it's drawn, and a conversation can hold thousands of these, which it draws again
// with each step Claude takes.
interface ReplyMarkdownProps {
  text: string;
  cwd: string | undefined;
  tone?: 'reply' | 'thinking';
}

export const ReplyMarkdown = memo(function ReplyMarkdown({ text, cwd, tone = 'reply' }: ReplyMarkdownProps) {
  // A click on a link to a file or folder opens it, and so does a middle click, which
  // would otherwise ask main.ts to open the link in the browser. A click on any other
  // link goes on to main.ts as before.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const href = clickedFileLink(event);
    if (href === undefined) return;
    event.preventDefault();
    window.files.open(href, cwd ?? null);
  }

  return (
    <Markdown
      mode="static"
      controls={false}
      lineNumbers={false}
      components={COMPONENTS}
      plugins={PLUGINS}
      urlTransform={keepFileLinks}
      className={tone === 'thinking' ? 'reply-markdown reply-markdown-thinking' : 'reply-markdown'}
      onClick={handleClick}
      onAuxClick={handleClick}
    >
      {text}
    </Markdown>
  );
});
