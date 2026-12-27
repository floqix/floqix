import { memo, type MouseEvent } from 'react';
import { Markdown, type Components, type PluginConfig } from '@pierre/words/react';
import { CodeHighlighter } from './lib/codeHighlighter';
import { DiffRenderer } from './lib/diff-renderer/diffRenderer';
import { ReplyFileLinks } from './lib/replyFileLinks';
import type { MarkdownTone } from './lib/markdownTone';
import { ReplyTone } from './lib/replyTone';

// Words' hooks take and return HTML. This one puts each table in a frame that scrolls
// sideways when the table is too wide, so the table itself can fill the frame's width.
const COMPONENTS: Components = {
  table: (html) => `<div data-reply-table="">${html}</div>`,
};

// Adds syntax highlighting to code blocks (see CodeHighlighter.plugin), and draws a diff
// as the app draws a change Claude made to a file (see DiffRenderer.renderer). One object
// for every reply: Words reads the text again whenever its plugins change.
const PLUGINS: PluginConfig = { code: CodeHighlighter.plugin, renderers: [DiffRenderer.renderer] };

// The tone a reply has unless it's given another.
const REPLY = new ReplyTone();

// One of Claude's replies, or a section of a skill's instructions on its page (see
// SkillPage), drawn from its Markdown by Words (@pierre/words): headings,
// lists, tables, quotes, code and links. A reply arrives whole for now, so Words draws
// it once (static mode). Code blocks show their language and no line numbers, with syntax
// highlighting, and have no copy button yet. A diff, as the user asked, has a green or
// red band on each line it adds or removes. The look is in ReplyMarkdown.css, beside this
// file (src/styles/app.css imports it), and main.ts opens web links in the browser. A
// summary of Claude's thinking (a ThinkingTone, in StepText) is in the chat's grey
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
  cwd?: string;
  tone?: MarkdownTone;
}

export const ReplyMarkdown = memo(function ReplyMarkdown({ text, cwd, tone = REPLY }: ReplyMarkdownProps) {
  // A click on a link to a file or folder opens it, and so does a middle click, which
  // would otherwise ask main.ts to open the link in the browser. A click on any other
  // link goes on to main.ts as before.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const href = ReplyFileLinks.clicked(event);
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
      urlTransform={ReplyFileLinks.keep}
      className={tone.className}
      onClick={handleClick}
      onAuxClick={handleClick}
    >
      {text}
    </Markdown>
  );
});
