import type { ClipboardEvent } from 'react';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import {
  HostSetup,
  type HostSystem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';
import type { AppKeyResult } from '@/lib/bridge';

// Where to paste the snippet that sets up a new host on its system (system), and what it
// does, in 13px grey, with Docker Desktop a link to its page where the system needs it
// running; then the snippet, as a reply's code block draws code: a white box with a 1px
// edge and 8px corners, headed by a grey band with the shell's name in 11px grey and the
// copy button at its right end, and under it the snippet in 12px mono, which scrolls
// sideways with a thin scrollbar should a line not fit. It shows over several lines, but
// goes on the clipboard on one (see HostSetup.oneLine), from the copy button or as a
// copy of what's selected in it. The snippet lets in the app's own public key (appKey),
// with the one-time pairing code (code), and publishes the container's SSH server on
// port, so it shows once the main process has the key; when it couldn't make it, what
// went wrong shows in its place, in 12px red.
interface SetupSnippetProps {
  system: HostSystem;
  appKey: AppKeyResult | undefined;
  code: string;
  port: number;
}

export function SetupSnippet({ system, appKey, code, port }: SetupSnippetProps) {
  const guide = HostSetup.GUIDES[system];
  const snippet = appKey?.key === undefined ? undefined : HostSetup.snippet(system, appKey.key, code, port);

  // A copy of what's selected in the snippet puts it on one line too. A selection that
  // reaches outside the snippet copies as it would anywhere else.
  function handleCopy(event: ClipboardEvent<HTMLPreElement>) {
    const snippet = event.currentTarget;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !snippet.contains(selection.anchorNode) || !snippet.contains(selection.focusNode)) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', HostSetup.oneLine(selection.toString()));
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-control text-muted-foreground">
        {guide.needsDockerDesktop ? (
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
      {appKey?.error !== undefined && <p className="text-small-relaxed text-destructive">{appKey.error}</p>}
      {snippet !== undefined && (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-block-header py-1 pr-1 pl-3 text-caption text-muted-foreground">
            <span className="min-w-0 flex-1 truncate">{guide.shell}</span>
            <CopyButton text={HostSetup.oneLine(snippet)} label="Copy the snippet" />
          </div>
          <pre
            onCopy={handleCopy}
            className="m-0 overflow-x-auto px-3 py-2.5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
          >
            <code className="font-mono text-small-relaxed text-foreground">{snippet}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
