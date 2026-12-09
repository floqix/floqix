// Adapted from the reference design's ending for a failed turn, and how it links web
// addresses in the reason; see THIRD_PARTY_NOTICES.md. Modified from the original: with
// Myna's alert icon, only its failed ending (not a stop, a usage limit or a refused
// login), and an empty row where it has its Retry, copy, roll back and fork buttons.

import type { ReactNode } from 'react';
import { DangerCircle } from '@mynaui/icons-react';

// A web address in an error's text, and the punctuation after one that ends its
// sentence rather than belonging to it.
const WEB_ADDRESS = /\bhttps?:\/\/[^\s<>"'`]+/giu;
const TRAILING_PUNCTUATION = /[),.;!?}\]]+$/u;

// The error's text as it was reported, with each web address in it made a link, which
// opens in the browser (see main.ts). A link is the theme's link blue (link), with a 45%
// underline 2px below the text (link-underline); pointing at it darkens both (link-hover)
// and the underline to 75% (link-hover-underline), over 150ms.
function linkified(text: string) {
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(WEB_ADDRESS)) {
    const href = match[0].replace(TRAILING_PUNCTUATION, '');
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));
    if (URL.canParse(href)) {
      parts.push(
        <a
          key={match.index}
          href={href}
          className="text-link underline decoration-link-underline underline-offset-2 transition-colors hover:text-link-hover hover:decoration-link-hover-underline"
        >
          {href}
        </a>,
        match[0].slice(href.length),
      );
    } else {
      parts.push(match[0]);
    }
    cursor = match.index + match[0].length;
  }
  parts.push(text.slice(cursor));
  return parts;
}

// What a turn shows when Claude couldn't answer: under "Worked for" and closer to it
// than the turn's usual 10px (4px), a red alert icon beside "The agent ran into a
// problem" in 14px medium red (destructive). Under that, 6px down, what went wrong
// (text), as it was reported, in a quiet block across the turn, as error output is
// code-like: white (card), 8px corners, 12px by 8px of padding, 12px monospace in the
// chat's grey, its line breaks kept, wrapping anywhere a long word needs. Then, 6px
// down, an empty 28px row, so the conversation ends the same distance above the text
// box as after a reply. It appears in place, as a reply does.
interface TurnErrorProps {
  text: string;
}

export function TurnError({ text }: TurnErrorProps) {
  return (
    <div role="alert" className="-mt-1.5 flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 items-start gap-2">
        <DangerCircle
          size={14}
          viewBox="1.2 1.2 21.6 21.6"
          stroke={1.35}
          aria-hidden="true"
          className="mt-[3px] shrink-0 text-destructive"
        />
        <span className="min-w-0 text-label font-medium text-destructive">The agent ran into a problem</span>
      </div>
      {text && (
        <div className="rounded-md bg-card px-3 py-2 font-mono text-small-relaxed whitespace-pre-wrap text-chat-muted wrap-anywhere">
          {linkified(text)}
        </div>
      )}
      <div aria-hidden="true" className="h-7" />
    </div>
  );
}
