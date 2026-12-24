// What the two buttons share, as PermissionPrompt's do.
const BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-button-edge bg-button bg-clip-padding px-2.5 text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active motion-reduce:transition-none';

// A stand-in for the card that asks you before Claude runs a command (PermissionPrompt),
// drawn as it is but for its menu of more ways to allow, as the app's own answers a real
// claude: the question, the command (command) in its grey well, and Deny (onDeny) and
// Allow once (onAllow).
interface PermissionCardProps {
  command: string;
  onAllow: () => void;
  onDeny: () => void;
}

export function PermissionCard({ command, onAllow, onDeny }: PermissionCardProps) {
  function handleAllow() {
    onAllow();
  }

  function handleDeny() {
    onDeny();
  }

  return (
    <div role="group" aria-label="Permission request" className="rounded-2xl border bg-card px-4 py-3.5">
      <p className="text-label text-foreground">Do you want to run this command?</p>
      <pre className="mt-2 rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code text-chat-muted">{command}</pre>
      <div className="mt-2 flex items-center justify-end gap-1.5">
        <button type="button" onClick={handleDeny} className={`${BUTTON} [--button-color:var(--color-secondary)] text-on-light`}>
          Deny
        </button>
        <button type="button" onClick={handleAllow} className={`${BUTTON} [--button-color:var(--color-accent-blue)] text-on-dark`}>
          Allow once
        </button>
      </div>
    </div>
  );
}
