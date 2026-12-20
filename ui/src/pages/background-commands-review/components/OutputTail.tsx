import { useLayoutEffect, useRef } from 'react';
import type { DemoCommand } from '../lib/interfaces/DemoCommand';

// The end of what a command printed, as claude reads it for a host while the command
// runs: the command line on a slightly darker band, and under a hairline its output,
// 11px mono in the chat's grey, as a command step opens onto in the conversation (see
// CommandBody), up to 128px tall, or 256px when tall. It keeps to its end as lines come
// while you're at its end: scrolling up more than a line stops that, and scrolling back
// down starts it again. It says so when the command hasn't printed anything.
interface OutputTailProps {
  command: DemoCommand;
  tall?: boolean;
}

export function OutputTail({ command, tall = false }: OutputTailProps) {
  const output = command.lines.join('\n');
  const outputRef = useRef<HTMLPreElement | null>(null);
  const atEnd = useRef(true);

  useLayoutEffect(() => {
    const element = outputRef.current;
    if (element && atEnd.current) element.scrollTop = element.scrollHeight;
  }, [output]);

  function handleScroll() {
    const element = outputRef.current;
    if (element) atEnd.current = element.scrollHeight - element.scrollTop - element.clientHeight < 18;
  }

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-command-border bg-command-card">
      <pre className="overflow-x-auto border-b border-divider bg-command-line px-3 py-1.5 font-mono text-caption-relaxed text-command-text [scrollbar-width:none]">
        {command.command}
      </pre>
      {output.trim() ? (
        <pre
          ref={outputRef}
          onScroll={handleScroll}
          className={`overflow-auto px-3 py-2 font-mono text-caption-relaxed text-chat-muted [scrollbar-width:none] ${tall ? 'max-h-64' : 'max-h-32'}`}
        >
          {output}
        </pre>
      ) : (
        <p className="px-3 py-2 text-small text-chat-muted">Nothing printed yet.</p>
      )}
    </div>
  );
}
