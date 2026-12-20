// The box under a step on a subagent's timeline (see TimelineStep) that holds what the
// step was given and what came of it, drawn as the Claude Code extension for VS Code
// draws it, as the user asked. Our own code, with the chat's colours and text styles.

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { TimelineEnd } from '@/components/claude-input/components/agent-step/lib/timelineEnd';

// The box's hairlines, as the chat's other boxes have them.
const BORDER = 'border-border';

// What a step was given and what came of it (rows: { label, text, error }, with any row
// that's null left out), as the extension draws it: a box 8px above and below, or none
// below when it ends the timeline (TimelineEnd.ENDS_TIMELINE), with a 1px border, 5px
// corners and the chat's faint grey behind, and a row for each, under a hairline after
// the first. Each row has its label at the left, "IN" or "OUT", as a caption in the
// chat's grey, as a tool's "Arguments" is labelled in the conversation, and beside it the
// text, in mono as a command is in the conversation, wrapping where it must.
//
// As there, a row shows only its first 60px, about three lines, fading out over the
// last 10px, or 130px when it says why the step failed (error). Clicking a cut-off row,
// or pressing Enter or Space on it, shows all of it, and doing so again cuts it back,
// where the extension opens the whole text in an editor tab. A click that ends
// selecting some of the text leaves the row as it is.
interface ToolCallBoxProps {
  rows: (BoxRowProps | null)[];
}

export function ToolCallBox({ rows }: ToolCallBoxProps) {
  const shown = rows.filter((row) => row !== null);
  if (shown.length === 0) return null;
  return (
    <div
      className={`my-2 grid max-w-full grid-cols-[max-content_minmax(0,1fr)] rounded-[5px] border bg-background ${BORDER} ${TimelineEnd.ENDS_TIMELINE}`}
    >
      {shown.map((row) => (
        <BoxRow key={row.label} {...row} />
      ))}
    </div>
  );
}

interface BoxRowProps {
  label: string;
  text: string;
  error?: boolean;
}

function BoxRow({ label, text, error = false }: BoxRowProps) {
  const content = useRef<HTMLDivElement>(null);
  // Whether the text is taller than the row shows of it, and whether it's open.
  const [clipped, setClipped] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const element = content.current;
    if (!element || open) return undefined;
    const measure = () => setClipped(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, open]);

  const opens = clipped || open;

  function handleClick() {
    if (!opens) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && content.current?.contains(selection.anchorNode)) return;
    setOpen(!open);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!opens || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    setOpen(!open);
  }

  return (
    <div className={`col-span-full grid grid-cols-subgrid border-t p-1 first:border-t-0 ${BORDER}`}>
      <div className="py-1 pr-2 pl-1 text-caption text-chat-muted select-none">{label}</div>
      <div
        ref={content}
        role={opens ? 'button' : undefined}
        tabIndex={opens ? 0 : undefined}
        aria-expanded={opens ? open : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={[
          'min-w-0 rounded-[3px] p-1 outline-none focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring',
          opens ? 'cursor-pointer' : '',
          open ? '' : 'overflow-hidden',
          open
            ? ''
            : error
              ? 'max-h-[130px] [mask-image:linear-gradient(to_bottom,black_120px,transparent_130px)]'
              : 'max-h-[60px] [mask-image:linear-gradient(to_bottom,black_50px,transparent_60px)]',
        ].join(' ')}
      >
        <pre className="m-0 font-mono text-caption-relaxed break-words whitespace-pre-wrap text-foreground">{text}</pre>
      </div>
    </div>
  );
}
