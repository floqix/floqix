// Its lines look as Diff's do, which are adapted from the reference design's diff of a file an agent
// changed; see THIRD_PARTY_NOTICES.md.

import { memo, useMemo, type ReactNode, type Ref } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import type { ProposedChange } from '@/lib/bridge';
import { ChangeLineKinds } from './lib/change-line-kind/changeLineKinds';
import { ChangeLines } from './lib/change-lines/changeLines';
import type { DiffPlace } from './lib/diff-place/diffPlace';
import type { ChangeLine } from './lib/interfaces/ChangeLine';

// The change Claude asks to make to a file (change; see ProposedChange), line by line: in the
// permission prompt, in a box as tall as six lines, or all of it in the side panel's Changes tab
// (place; see DiffPlace), where a line too long for it wraps, and the words that changed in a line
// Claude rewrites are on a darker band. Each line is in 12px mono.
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
  place: DiffPlace;
  waiting: boolean;
  boxRef?: Ref<HTMLDivElement>;
}

export function ProposedDiff({ change, place, waiting, boxRef }: ProposedDiffProps) {
  const { path, patch, compared, truncated, lineCount, note } = change;
  // By what it's worked out from, as claude's requests come anew with each change to any of them.
  const lines = useMemo(() => place.linesOf({ patch, compared }), [patch, compared, place]);

  return (
    <div className={`overflow-hidden bg-background ${place.frame}`}>
      {note && (
        <DiffNote place={place} warns={!compared}>
          {note}
        </DiffNote>
      )}
      {lines.length > 0 && (
        <div
          ref={boxRef}
          role="group"
          tabIndex={place.focusable ? 0 : undefined}
          aria-label={compared ? `Change to ${path}` : `Claude's version of ${path}`}
          className={[
            'overflow-auto border-border font-mono text-small-code outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
            place.box,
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
  const what = lines.some(({ kind }) => kind === ChangeLineKinds.PLAIN) ? 'This is' : 'This diff is';
  const extent = shown < lineCount ? `the first ${shown.toLocaleString('en-US')} of ${lineCount.toLocaleString('en-US')} lines` : 'only the start of its line';
  return `${what} truncated: it shows ${extent}.`;
}

// What's true of the diff as a whole (children), after a triangle when it's something to look out for
// (warns).
interface DiffNoteProps {
  place: DiffPlace;
  warns: boolean;
  children: ReactNode;
}

function DiffNote({ place, warns, children }: DiffNoteProps) {
  return (
    <p className={`flex shrink-0 items-start gap-1.5 py-1.5 text-small-relaxed text-muted-foreground ${place.inset}`}>
      {warns && <DangerTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />}
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  );
}

// The lines. Drawn again only when they change, as there can be thousands.
interface DiffLinesProps {
  lines: ChangeLine[];
  place: DiffPlace;
}

const DiffLines = memo(function DiffLines({ lines, place }: DiffLinesProps) {
  return (
    <div className={`py-1 text-diff-text ${place.wrap}`}>
      {lines.map(({ kind, text, parts }, index) => {
        const Tag = kind.tag;
        return (
          <Tag key={index} className={`block min-h-[1lh] ${kind.look(place.inset)}`}>
            {parts?.map((part, at) =>
              part.changed ? (
                <span key={at} className={`rounded-[3px] ${kind.wordLook}`}>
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
