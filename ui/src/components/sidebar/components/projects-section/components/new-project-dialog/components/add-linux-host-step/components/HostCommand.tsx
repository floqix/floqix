import { CopyButton } from '@/components/common/copy-button/CopyButton';

// A command for the user to run on a Linux computer (computer, its name), drawn as Add a container draws its
// snippet (see SetupSnippet): a white box with a 1px edge and 8px corners, headed by a
// grey band that says where to run it, in 11px grey, with the copy button (copyLabel, as
// its tooltip says) at its right end; and under it the command, in 12px mono, wrapping
// where it doesn't fit, as it goes on the clipboard on one line.
interface HostCommandProps {
  command: string;
  computer: string;
  copyLabel: string;
}

export function HostCommand({ command, computer, copyLabel }: HostCommandProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border bg-block-header py-1 pr-1 pl-3 text-caption text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">Terminal on {computer}</span>
        <CopyButton text={command} label={copyLabel} />
      </div>
      <pre className="m-0 px-3 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <code className="font-mono text-small-relaxed text-foreground">{command}</code>
      </pre>
    </div>
  );
}
