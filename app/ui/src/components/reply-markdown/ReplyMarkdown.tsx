import { memo, type KeyboardEvent, type MouseEvent } from 'react';
import { Markdown, type Components, type PluginConfig } from '@pierre/words/react';
import { CodeHighlighter } from './lib/codeHighlighter';
import { DiffRenderer } from './lib/diff-renderer/diffRenderer';
import { ReplyFileLinks } from './lib/replyFileLinks';
import { ReplyImages } from './lib/replyImages';
import type { MarkdownTone } from './lib/markdownTone';
import { ReplyTone } from './lib/replyTone';

// Words' hooks take and return HTML. This one puts each table in a frame that scrolls
// sideways when the table is too wide, so the table itself can fill the frame's width.
const COMPONENTS: Components = {
  table: (html) => `<div data-reply-table="">${html}</div>`,
};

// The same hooks, with those that have a click on an image open it large (see ReplyImages).
const OPENING_IMAGES: Components = { ...COMPONENTS, ...ReplyImages.hooks };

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
// is relative (see ReplyMarkdown.main.ts). With onOpenImage(name, url), such as in a chat, a
// click on an image that isn't a link opens it large, its text as its name (see ReplyImages).
//
// Drawn again only when its text, its folder or onOpenImage changes: Words checks its text
// again each time it's drawn, and a conversation can hold thousands of these, which it draws
// again with each step Claude takes.
interface ReplyMarkdownProps {
  text: string;
  cwd?: string;
  tone?: MarkdownTone;
  onOpenImage?: (name: string, url: string) => void;
}

export const ReplyMarkdown = memo(function ReplyMarkdown({ text, cwd, tone = REPLY, onOpenImage }: ReplyMarkdownProps) {
  // A click on a link to a file or folder opens it, and so does a middle click, which
  // would otherwise ask main.ts to open the link in the browser. A click on any other
  // link goes on to main.ts as before.
  function handleLinkClick(event: MouseEvent<HTMLDivElement>) {
    const href = ReplyFileLinks.clicked(event);
    if (href === undefined) return;
    event.preventDefault();
    window.files.open(href, cwd);
  }

  // Opens the image that a click or a key press is on (target), and says whether it did: not on
  // anything else, an image in a link included, nor on an image that hasn't loaded, such as one
  // that's no longer on the web.
  function openImage(target: EventTarget) {
    if (!(target instanceof HTMLImageElement) || !target.matches('[data-reply-image]') || target.naturalWidth === 0) return false;
    onOpenImage?.(target.alt || 'Image', target.src);
    return true;
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!openImage(event.target)) handleLinkClick(event);
  }

  // Enter and Space open an image that has the focus, as they press a button.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if ((event.key === 'Enter' || event.key === ' ') && openImage(event.target)) event.preventDefault();
  }

  return (
    <Markdown
      mode="static"
      controls={false}
      lineNumbers={false}
      components={onOpenImage ? OPENING_IMAGES : COMPONENTS}
      plugins={PLUGINS}
      urlTransform={ReplyFileLinks.keep}
      className={tone.className}
      onClick={handleClick}
      onAuxClick={handleLinkClick}
      onKeyDown={handleKeyDown}
    >
      {text}
    </Markdown>
  );
});
