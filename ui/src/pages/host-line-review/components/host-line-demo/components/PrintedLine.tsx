import { CopyButton } from '@/components/common/copy-button/CopyButton';

// What the host's snippet says before the line and after it, as it does now (see
// printHostLine in host/src/setup.ts).
const BEFORE = 'The app can sign in to the floqix container now. Paste this line in its Add a host popup:';
const AFTER = 'The app reaches it on port 2222: on AWS or another cloud, let TCP port 2222 in, as in its security group.';

// The end of what the host's snippet printed in its terminal: that the app can sign in
// now, the line to paste (line), and what lets the app reach the port in a cloud. It's
// drawn as the popup's snippet is: a white box with a 1px edge and 8px corners, headed by
// a grey band that says what it is in 11px grey, with a copy button at its right end that
// copies the line alone, and under it the text in 12px mono, wrapping where a line
// doesn't fit.
interface PrintedLineProps {
  line: string;
}

export function PrintedLine({ line }: PrintedLineProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border bg-block-header py-1 pr-1 pl-3 text-caption text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">The end of what the snippet printed on the host</span>
        <CopyButton text={line} label="Copy the line" />
      </div>
      <pre className="m-0 px-3 py-2.5 break-words whitespace-pre-wrap">
        <code className="font-mono text-small-relaxed text-foreground">{`${BEFORE}\n\n${line}\n\n${AFTER}`}</code>
      </pre>
    </div>
  );
}
