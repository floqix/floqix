import { memo, type ReactNode, type Ref } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import type { ChangeLine } from '@/pages/permission-diff-review/lib/interfaces/ChangeLine';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';

// How much room the diff takes (size), and what holds it: a box as tall as the permission prompt's now
// (compact), or up to half as tall as the chat (half), each of which scrolls past that; all of
// it, however tall (whole); or a panel of its own, which it fills (panel).
const FRAMES = {
  compact: 'rounded-lg border border-border',
  half: 'rounded-lg border border-border',
  whole: 'rounded-lg border border-border',
  panel: 'flex min-h-0 flex-1 flex-col',
};
const BOXES = {
  compact: 'max-h-32 overflow-auto',
  half: 'max-h-[50cqh] overflow-auto',
  whole: '',
  panel: 'min-h-0 flex-1 overflow-auto',
};

// A line by its kind. An added one is on a faint green band after a green +, and a removed one
// on a faint red band after a red −, each in a 16px column, as in the app's diffs (see Diff).
// They're ins and del elements, so a screen reader can tell them from the lines around them.
const LINES = {
  add: { Tag: 'ins', look: "relative bg-diff-added pr-2.5 pl-6.5 no-underline before:absolute before:left-2.5 before:w-4 before:text-center before:text-success before:content-['+']" },
  remove: { Tag: 'del', look: "relative bg-diff-removed pr-2.5 pl-6.5 no-underline before:absolute before:left-2.5 before:w-4 before:text-center before:text-destructive before:content-['-']" },
  context: { Tag: 'div', look: 'pr-2.5 pl-6.5' },
  hunk: { Tag: 'div', look: 'pr-2.5 pl-6.5' },
  plain: { Tag: 'div', look: 'px-2.5' },
} as const;

// The change Claude asks to make (sample), drawn as the app draws a diff now, but for two
// things. What's true of it as a whole is said in grey after an amber triangle, rather than all
// in the red that made it read as an error: over it, that it's not compared with the file, and
// under it, that it's truncated, which is over it too where all of it shows, as its end is then
// thousands of lines from where you start to read. And where it wraps, a line too long for the
// box goes on under itself, with the words that changed on a darker band, rather than off to the
// right.
//
// The keyboard scrolls it: the browser lets a box that scrolls take the focus, and one that
// doesn't takes it here, to scroll what it's in, as does one that boxRef gets, to be given it.
interface DemoDiffProps {
  sample: SampleChange;
  size: keyof typeof FRAMES;
  wraps?: boolean;
  boxRef?: Ref<HTMLDivElement>;
}

export function DemoDiff({ sample, size, wraps = false, boxRef }: DemoDiffProps) {
  const { path, lines, lineCount, notCompared } = sample;
  const truncated =
    lines.length < lineCount
      ? `This diff is truncated: it shows the first ${lines.length.toLocaleString('en-US')} of ${lineCount.toLocaleString('en-US')} lines. Nothing is written until you allow it.`
      : undefined;

  return (
    <div className={`overflow-hidden bg-background ${FRAMES[size]}`}>
      {notCompared && (
        <div className="shrink-0 border-b border-border">
          <DiffNote>{notCompared}</DiffNote>
        </div>
      )}
      {truncated && size === 'whole' && (
        <div className="shrink-0 border-b border-border">
          <DiffNote>{truncated}</DiffNote>
        </div>
      )}
      <div
        ref={boxRef}
        role="group"
        tabIndex={size === 'whole' || boxRef ? 0 : undefined}
        aria-label={notCompared ? `Claude's version of ${path}` : `Change to ${path}`}
        className={`font-mono text-small-code outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${BOXES[size]}`}
      >
        <DiffLines lines={lines} wraps={wraps} />
      </div>
      {truncated && (
        <div className="shrink-0 border-t border-border">
          <DiffNote>{truncated}</DiffNote>
        </div>
      )}
    </div>
  );
}

// What's true of the diff as a whole (children).
interface DiffNoteProps {
  children: ReactNode;
}

function DiffNote({ children }: DiffNoteProps) {
  return (
    <p className="flex items-start gap-1.5 px-2.5 py-1.5 text-small-relaxed text-muted-foreground">
      <DangerTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

// The lines, in a column as wide as the longest of them, so every band fills it, or as the box,
// when they wrap. Drawn again only when they change, as there can be thousands.
interface DiffLinesProps {
  lines: ChangeLine[];
  wraps: boolean;
}

const DiffLines = memo(function DiffLines({ lines, wraps }: DiffLinesProps) {
  return (
    <div className={`py-1 text-diff-text ${wraps ? 'wrap-anywhere whitespace-pre-wrap' : 'w-max min-w-full whitespace-pre'}`}>
      {lines.map(({ kind, parts }, index) => {
        const { Tag, look } = LINES[kind];
        return (
          <Tag key={index} className={`block min-h-[1lh] ${look}`}>
            {parts.map(({ text, changed }, at) =>
              wraps && changed ? (
                <span key={at} className={`rounded-[3px] ${kind === 'add' ? 'bg-diff-added-word' : 'bg-diff-removed-word'}`}>
                  {text}
                </span>
              ) : (
                text
              ),
            )}
          </Tag>
        );
      })}
    </div>
  );
});
