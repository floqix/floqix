import { Check, Copy } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { CopiedCheck } from '@/components/common/lib/copiedCheck';

// A command to run in a terminal (command), in monospace, with Copy at its end, whose icon turns
// into a check for a moment once it's copied. It always shows whole, wrapping where one line
// doesn't hold it. A review's built page can't reach the clipboard, so there it only shows the
// check.
interface CommandLineProps {
  command: string;
}

export function CommandLine({ command }: CommandLineProps) {
  const check = CopiedCheck.useCopiedCheck();

  function handleCopy() {
    void window.clipboard.writeText(command);
    check.show();
  }

  return (
    <span className="inline-flex min-h-7 max-w-full min-w-0 items-center gap-1 rounded-md border border-border bg-block-header pr-0.5 pl-2.5">
      <code className="min-w-0 py-1 font-mono text-small [overflow-wrap:anywhere] text-foreground select-text">{command}</code>
      <IconButton label="Copy the command" tooltip={check.shown() ? 'Copied' : 'Copy'} onClick={handleCopy}>
        {check.shown() ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </IconButton>
    </span>
  );
}
