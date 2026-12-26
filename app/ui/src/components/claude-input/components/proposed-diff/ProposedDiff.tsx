// Its lines look as Diff's do, which are adapted from the reference design's diff of a file an agent
// changed; see THIRD_PARTY_NOTICES.md.

import { memo, useMemo, type ReactNode, type Ref } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import type { ProposedChange } from '@/lib/bridge';
import { ChangeLines } from './lib/change-lines/changeLines';
import type { ChangeLine } from './lib/interfaces/ChangeLine';

// What holds the diff where it's shown (place): a box of its own in the permission prompt, which
// scrolls past six lines, or all that the side panel has left for it.
const FRAMES = {
  prompt: 'rounded-lg border border-border',
  panel: 'flex min-h-0 flex-1 flex-col',
};
const BOXES = {
  prompt: 'max-h-32',
  panel: 'min-h-0 flex-1',
};

// How far in from its sides the text there starts that has no + or − before it: in the panel, as
// far as the panel's title.
const INSETS = {
  prompt: 'px-2.5',
  panel: 'px-4',
};

// How a line too long for it goes on there: in the prompt, past its right edge, with every line as
// wide as the longest, so that each one's band is as wide as the rest, or in the panel, under itself.
const WRAPS = {
  prompt: 'w-max min-w-full whitespace-pre',
  panel: 'wrap-anywhere whitespace-pre-wrap',
};

// A line by its kind. An added one is on a faint green band after a green +, and a removed one on a
// faint red band after a red −, each in a 16px column, which the lines around them leave empty, and
// which a line that wraps goes on after. They're ins and del elements, so a screen reader can tell
// them from the lines around them.
const LINES = {
  add: { Tag: 'ins', look: "relative bg-diff-added pr-2.5 pl-6.5 no-underline before:absolute before:left-2.5 before:w-4 before:text-center before:text-success before:content-['+']" },
  remove: { Tag: 'del', look: "relative bg-diff-removed pr-2.5 pl-6.5 no-underline before:absolute before:left-2.5 before:w-4 before:text-center before:text-destructive before:content-['-']" },
  context: { Tag: 'div', look: 'pr-2.5 pl-6.5' },
  hunk: { Tag: 'div', look: 'pr-2.5 pl-6.5' },
  note: { Tag: 'div', look: 'pr-2.5 pl-6.5' },
  // A file's whole text, which has no + or − at all (see INSETS).
  plain: { Tag: 'div', look: undefined },
} as const;

// The change Claude asks to make to a file (change; see ProposedChange), line by line: in the
// permission prompt, in a box as tall as six lines, or all of it in the side panel's Changes tab
// (place), where a line too long for it wraps, and the words that changed in a line Claude rewrites
// are on a darker band. Each line is in 12px mono.
//
// What the lines don't say themselves is in grey after an amber triangle: over them, why they weren't
// compared with the file, and what they are instead; and under them, that there are more than the app
// shows, and while the change still waits for your answer (waiting), that nothing is written until
// then. A change that changes nothing says so, without the triangle, in place of lines.
//
// The keyboard scrolls it: the browser lets a box that scrolls take the focus, and the side panel's
// takes it even when it doesn't, as opening the diff gives it to the box, which boxRef gets.
interface ProposedDiffProps {
  change: ProposedChange;
  place: 'prompt' | 'panel';
  waiting: boolean;
  boxRef?: Ref<HTMLDivElement>;
}

export function ProposedDiff({ change, place, waiting, boxRef }: ProposedDiffProps) {
  const { path, patch, compared, truncated, lineCount, note } = change;
  const inPanel = place === 'panel';
  // By what it's worked out from, as claude's requests come anew with each change to any of them.
  const lines = useMemo(() => (inPanel ? ChangeLines.withChangedWords({ patch, compared }) : ChangeLines.of({ patch, compared })), [patch, compared, inPanel]);

  return (
    <div className={`overflow-hidden bg-background ${FRAMES[place]}`}>
      {note && (
        <DiffNote place={place} warns={!compared}>
          {note}
        </DiffNote>
      )}
      {lines.length > 0 && (
        <div
          ref={boxRef}
          role="group"
          tabIndex={inPanel ? 0 : undefined}
          aria-label={compared ? `Change to ${path}` : `Claude's version of ${path}`}
          className={[
            'overflow-auto border-border font-mono text-small-code outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
            BOXES[place],
            note ? 'border-t' : '',
            truncated ? 'border-b' : '',
          ].join(' ')}
        >
          <DiffLines lines={lines} place={place} />
        </div>
      )}
      {truncated && (
        <DiffNote place={place} warns>
          {truncatedNote(lines, lineCount)}
          {waiting && ' Nothing is written until you allow it.'}
        </DiffNote>
      )}
    </div>
  );
}

// How much of a change that has more lines than the app shows is in lines, of its lineCount. One that
// has a single line, as a minified file does, is truncated within it.
function truncatedNote(lines: ChangeLine[], lineCount: number) {
  const shown = ChangeLines.countOf(lines);
  const what = lines.some(({ kind }) => kind === 'plain') ? 'This is' : 'This diff is';
  const extent = shown < lineCount ? `the first ${shown.toLocaleString('en-US')} of ${lineCount.toLocaleString('en-US')} lines` : 'only the start of its line';
  return `${what} truncated: it shows ${extent}.`;
}

// What's true of the diff as a whole (children), after a triangle when it's something to look out for
// (warns).
interface DiffNoteProps {
  place: ProposedDiffProps['place'];
  warns: boolean;
  children: ReactNode;
}

function DiffNote({ place, warns, children }: DiffNoteProps) {
  return (
    <p className={`flex shrink-0 items-start gap-1.5 py-1.5 text-small-relaxed text-muted-foreground ${INSETS[place]}`}>
      {warns && <DangerTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />}
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  );
}

// The lines. Drawn again only when they change, as there can be thousands.
interface DiffLinesProps {
  lines: ChangeLine[];
  place: ProposedDiffProps['place'];
}

const DiffLines = memo(function DiffLines({ lines, place }: DiffLinesProps) {
  return (
    <div className={`py-1 text-diff-text ${WRAPS[place]}`}>
      {lines.map(({ kind, text, parts }, index) => {
        const { Tag, look = INSETS[place] } = LINES[kind];
        return (
          <Tag key={index} className={`block min-h-[1lh] ${look}`}>
            {parts?.map((part, at) =>
              part.changed ? (
                <span key={at} className={`rounded-[3px] ${kind === 'add' ? 'bg-diff-added-word' : 'bg-diff-removed-word'}`}>
                  {part.text}
                </span>
              ) : (
                part.text
              ),
            ) ?? text}
          </Tag>
        );
      })}
    </div>
  );
});
