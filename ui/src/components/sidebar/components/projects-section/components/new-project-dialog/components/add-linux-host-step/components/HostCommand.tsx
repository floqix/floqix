import { CopyButton } from '@/components/common/copy-button/CopyButton';

// The command that authorizes the app on a Linux host (host, its address), for the user to
// run there (see AccessCommand), drawn as Add a container draws its own (see CommandBox): a
// white box with a 1px edge and 8px corners, headed by a grey band that says where to run it,
// in 11px grey, with the copy button at its right end; and under it the command, in 12px
// mono, wrapping where it doesn't fit, as it goes on the clipboard on one line.
//
// There's no command until the app has its key, which it takes a moment to generate the first
// time. The box is as tall then as with the command's four lines in it, so what's around it
// stays where it is when the command comes. A copy of it, with the button or of what you
// select in it, goes to onCopy.
interface HostCommandProps {
  command: string | undefined;
  host: string;
  onCopy: () => void;
}

export function HostCommand({ command, host, onCopy }: HostCommandProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex h-9 items-center gap-2 border-b border-border bg-block-header pr-1 pl-3 text-caption text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">Terminal on {host}</span>
        {command !== undefined && <CopyButton text={command} label="Copy the command" onCopy={onCopy} />}
      </div>
      <pre onCopy={onCopy} className="m-0 px-3 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <code className="block min-h-[4lh] font-mono text-small-relaxed text-foreground">{command}</code>
      </pre>
    </div>
  );
}
