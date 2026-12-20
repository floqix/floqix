import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { TaskOutput } from '@/lib/bridge';

// How often the output is read again while the command runs, in ms, as the Claude Code
// extension for VS Code reads it.
const READ_MS = 1000;

// Escape sequences a terminal reads as colours and cursor moves, which would show here
// as clutter such as [0m.
const ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

// The end of what a command in the background has printed (see TaskOutput), as a
// command step opens onto in the conversation (see CommandBody): one soft card, with the
// command line (command) on a slightly darker band, and under a hairline what it printed,
// in the chat's grey, up to 256px tall before it scrolls, both 11px mono. It keeps to
// its end as lines come while you're at its end: scrolling up more than 4px stops that,
// and scrolling back down starts it again. A line a progress bar rewrote shows only its
// last state, and colour codes are left out. Under the card, in the grey's 12px, when
// what's shown is only the end: "Showing the end of 12.3 KB of output."
//
// It reads the output from the tab's claude (tabId) by the command's task ID (taskId), at
// once and then each second while the command runs (running), and once more as it ends.
// Until it has some it says "No output yet" while the command runs, or "No output" once
// it has ended; and when claude can't read it, such as after the app restarted, "The
// output isn't available."
interface OutputTailProps {
  tabId: number;
  taskId: string | undefined;
  running: boolean;
  command: string;
}

export function OutputTail({ tabId, taskId, running, command }: OutputTailProps) {
  const read = useTaskOutput(tabId, taskId, running);
  const outputRef = useRef<HTMLPreElement | null>(null);
  const atEnd = useRef(true);
  const text = useMemo(() => (read && read.error === undefined ? shownOutput(read.output, read.truncated) : ''), [read]);

  useLayoutEffect(() => {
    const element = outputRef.current;
    if (element && atEnd.current) element.scrollTop = element.scrollHeight;
  }, [text]);

  function handleScroll() {
    const element = outputRef.current;
    if (element) atEnd.current = element.scrollHeight - element.scrollTop - element.clientHeight <= 4;
  }

  let note: string | undefined;
  if (read?.error !== undefined || (read === undefined && !taskId)) note = "The output isn't available.";
  else if (read !== undefined && !text.trim()) note = running ? 'No output yet' : 'No output';

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-command-border bg-command-card">
        {command && (
          <pre className="overflow-x-auto bg-command-line px-3 py-2 font-mono text-caption-relaxed break-words whitespace-pre-wrap text-command-text [scrollbar-width:none]">
            {command}
          </pre>
        )}
        {text.trim() ? (
          <pre
            ref={outputRef}
            onScroll={handleScroll}
            className={`max-h-64 overflow-auto px-3 py-2 font-mono text-caption-relaxed text-chat-muted [scrollbar-width:none] ${command ? 'border-t border-divider' : ''}`}
          >
            {text}
          </pre>
        ) : (
          <p className={`px-3 py-2 text-small text-chat-muted ${command ? 'border-t border-divider' : ''}`}>{note ?? 'Reading the output…'}</p>
        )}
      </div>
      {read && read.error === undefined && read.truncated && (
        <p className="text-small text-muted-foreground">Showing the end of {(read.totalBytes / 1024).toFixed(1)} KB of output.</p>
      )}
    </div>
  );
}

// What a command printed (output) as it's shown: without colour codes, each line a
// progress bar rewrote with carriage returns at its last state, and, when it's only the
// end (truncated), without its first line, which the cut may have split.
function shownOutput(output: string, truncated: boolean) {
  const lines = output
    .replace(ANSI, '')
    .split('\n')
    .map((line) => line.replace(/\r$/, '').split('\r').at(-1) ?? '');
  return (truncated ? lines.slice(1) : lines).join('\n');
}

// The end of the output of the command with the task ID taskId, read from the claude of
// the tab numbered tabId at once and then every READ_MS while it runs (running), and once
// more when it stops running; undefined until the first read comes.
function useTaskOutput(tabId: number, taskId: string | undefined, running: boolean) {
  const [read, setRead] = useState<TaskOutput | undefined>(undefined);
  useEffect(() => {
    if (!taskId) return undefined;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function readNow() {
      if (!taskId) return;
      window.claude.taskOutput({ tabId, taskId }).then((result) => {
        if (!live) return;
        setRead(result);
        if (running) timer = setTimeout(readNow, READ_MS);
      });
    }
    readNow();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [tabId, taskId, running]);
  return read;
}
