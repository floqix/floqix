import { useMemo, useRef } from 'react';
import { OutputScroll } from '@/components/claude-input/components/command-card/lib/outputScroll';
import { TaskOutputText } from '@/components/claude-input/components/command-card/lib/taskOutputText';
import { TaskOutputReader } from '@/components/claude-input/components/command-card/lib/taskOutputReader';

// The end of what a command in the background has printed (see TaskOutput), as a
// command step opens onto in the conversation (see CommandBody): one soft card, with the
// command line (command) on a slightly darker band, and under a hairline what it printed,
// in the chat's grey, up to 256px tall before it scrolls, both 11px mono. It keeps to
// its end as lines come while you're at its end: scrolling up more than 4px stops that,
// and scrolling back down starts it again (see OutputScroll). A line a progress bar rewrote
// shows only its last state, and colour codes are left out. Under the card, in the grey's
// 12px, when what's shown is only the end: "Showing the end of 12.3 KB of output."
//
// It reads the output from the tab's claude (tabId) by the command's task ID (taskId), at
// once and then each second while the command runs (running), and once more as it ends
// (see TaskOutputReader). Until it has some it says "No output yet" while the command
// runs, or "No output" once it has ended; and when claude can't read it, such as after
// the app restarted, "The output isn't available."
interface OutputTailProps {
  tabId: number;
  taskId?: string;
  running: boolean;
  command: string;
}

export function OutputTail({ tabId, taskId, running, command }: OutputTailProps) {
  const read = TaskOutputReader.useTaskOutput(tabId, running, taskId);
  const outputRef = useRef<HTMLPreElement>(null);
  const text = useMemo(() => (read?.output !== undefined ? TaskOutputText.of(read.output, read.truncated === true) : ''), [read]);
  const scroll = OutputScroll.useOutputScroll(outputRef, text);

  function handleScroll() {
    scroll.scrolled();
  }

  // What it says in place of the output, when it has none to show.
  function noteOf() {
    if (read?.error !== undefined || (read === undefined && !taskId)) return "The output isn't available.";
    if (read !== undefined && !text.trim()) return running ? 'No output yet' : 'No output';
    return undefined;
  }
  const note = noteOf();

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
      {read?.truncated && read.totalBytes !== undefined && (
        <p className="text-small text-muted-foreground">Showing the end of {(read.totalBytes / 1024).toFixed(1)} KB of output.</p>
      )}
    </div>
  );
}
