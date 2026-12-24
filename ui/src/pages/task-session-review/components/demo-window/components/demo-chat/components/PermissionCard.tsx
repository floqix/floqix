// The pills of the app's permission prompt (PermissionPrompt): Deny in light grey, and
// Allow once in the accent blue.
const BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-button-edge bg-button bg-clip-padding px-2.5 text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active motion-reduce:transition-none';
const DENY = `${BUTTON} [--button-color:var(--color-secondary)] text-on-light`;
const ALLOW = `${BUTTON} [--button-color:var(--color-accent-blue)] text-on-dark`;

// A command that Claude asks to run in a demo's chat, in the text box's place, drawn as
// the app's permission prompt is: the question, the command in a small well (command), and
// Deny and Allow once.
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
    <div role="group" aria-label="Permission prompt" className="rounded-2xl border border-border bg-card px-4 py-3.5">
      <p className="text-label text-foreground">Do you want to run this command?</p>
      <pre className="mt-2 rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code text-chat-muted">{command}</pre>
      <div className="mt-2 flex items-center justify-end gap-1.5">
        <button type="button" onClick={handleDeny} className={DENY}>
          Deny
        </button>
        <button type="button" onClick={handleAllow} className={ALLOW}>
          Allow once
        </button>
      </div>
    </div>
  );
}
