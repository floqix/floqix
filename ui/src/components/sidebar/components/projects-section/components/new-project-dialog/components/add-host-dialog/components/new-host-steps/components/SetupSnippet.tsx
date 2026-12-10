import { CopyButton } from '@/components/common/copy-button/CopyButton';
import {
  HostSetup,
  type HostSystem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';

// Where to paste the snippet that sets up a new host on its system (system), and what it
// does, in 13px grey, with Docker Desktop a link to its page where the system needs it
// running; then the snippet, as a reply's code block draws code: a white box with a 1px
// edge and 8px corners, headed by a grey band with the shell's name in 11px grey and the
// copy button at its right end, and under it the snippet in 12px mono, which scrolls
// sideways with a thin scrollbar should a line not fit.
interface SetupSnippetProps {
  system: HostSystem;
}

export function SetupSnippet({ system }: SetupSnippetProps) {
  const guide = HostSetup.GUIDES[system];

  return (
    <div className="flex flex-col gap-2">
      <p className="text-control text-muted-foreground">
        {guide.desktop ? (
          <>
            With{' '}
            <a href="https://www.docker.com/products/docker-desktop/" className="text-link underline decoration-link-underline underline-offset-2">
              Docker Desktop
            </a>{' '}
            running, paste
          </>
        ) : (
          'Paste'
        )}{' '}
        this into {guide.pasteInto} on the {guide.machine}. {guide.does}
      </p>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border bg-block-header py-1 pr-1 pl-3 text-caption text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{guide.shell}</span>
          <CopyButton text={guide.snippet} label="Copy the snippet" />
        </div>
        <pre className="m-0 overflow-x-auto px-3 py-2.5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <code className="font-mono text-small-relaxed text-foreground">{guide.snippet}</code>
        </pre>
      </div>
    </div>
  );
}
