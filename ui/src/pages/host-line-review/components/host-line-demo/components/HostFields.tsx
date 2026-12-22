import { useId, type ChangeEvent, type ClipboardEvent, type Ref } from 'react';
import { HostLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostLine';
import type { FieldProblem, SshLine } from '@/pages/host-line-review/lib/hostParts';

// As the popup's address field (HostAddressField) draws them. Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// The fields of the Add a host popup that say how to reach a host, as the demo draws them.
// At first there's the address alone, as the popup has it now: localhost, or the line a
// host's snippet printed, with hint under it. Pasting a whole line in it splits the line
// into its parts (onLinePaste), in place of what was in the field: the address goes in
// the field, and beside it comes the port, both of which you can change, as they're
// where the app connects; and under them shows the SSH key the app will trust there,
// with the user it signs in as (line), to check. The port and the key stay out of the
// way while the address is localhost, which needs neither. What's wrong with a field
// (problem) takes the hint's place, in red, and marks the field. Changes go to
// onAddressChange and onPortChange, and ref to the address, for the popup to focus.
interface HostFieldsProps {
  ref?: Ref<HTMLInputElement>;
  address: string;
  port: string;
  line: SshLine | undefined;
  hint: string;
  problem: FieldProblem | undefined;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
  onLinePaste: (line: SshLine) => void;
}

export function HostFields({ ref, address, port, line, hint, problem, onAddressChange, onPortChange, onLinePaste }: HostFieldsProps) {
  const id = useId();
  const target = HostLine.read(address);
  const parts = line !== undefined && !('kind' in target && target.kind === 'local');

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    onAddressChange(event.target.value);
  }

  function handlePortChange(event: ChangeEvent<HTMLInputElement>) {
    onPortChange(event.target.value);
  }

  // A whole line pasted in the address splits into its parts; anything else pastes as
  // it would in any field.
  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = HostLine.read(event.clipboardData.getData('text'));
    if (!('kind' in pasted) || pasted.kind !== 'ssh') return;
    event.preventDefault();
    onLinePaste(pasted);
  }

  let note = hint;
  if (problem) note = problem.text;
  else if (parts) note = "Where this computer connects to the container's SSH server.";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label htmlFor={`${id}-address`} className={LABEL}>
            Address
          </label>
          <input
            ref={ref}
            id={`${id}-address`}
            value={address}
            onChange={handleAddressChange}
            onPaste={handlePaste}
            autoComplete="off"
            spellCheck={false}
            placeholder="localhost, or the line the snippet printed"
            aria-invalid={problem?.field === 'address' ? true : undefined}
            aria-describedby={`${id}-note`}
            className={FIELD}
          />
        </div>
        {parts && (
          <div className="flex w-24 shrink-0 animate-in flex-col gap-2 fade-in-0 duration-150 motion-reduce:animate-none">
            <label htmlFor={`${id}-port`} className={LABEL}>
              Port
            </label>
            <input
              id={`${id}-port`}
              value={port}
              onChange={handlePortChange}
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={problem?.field === 'port' ? true : undefined}
              aria-describedby={`${id}-note`}
              className={FIELD}
            />
          </div>
        )}
      </div>
      <p id={`${id}-note`} className={problem ? PROBLEM : HINT}>
        {note}
      </p>
      {parts && line && <KeyBlock user={line.user} hostKey={line.hostKey} />}
    </div>
  );
}

// The SSH key the app will trust at the host, as the line has it (hostKey), to check: in
// 12px mono, in a white box with a 1px edge and 6px corners, wrapping where it doesn't
// fit, under its label, and over what it is, with the user the app signs in as (user).
interface KeyBlockProps {
  user: string;
  hostKey: string;
}

function KeyBlock({ user, hostKey }: KeyBlockProps) {
  const id = useId();

  return (
    <div role="group" aria-labelledby={id} className="mt-2 flex animate-in flex-col gap-2 fade-in-0 duration-150 motion-reduce:animate-none">
      <p id={id} className={LABEL}>
        SSH key
      </p>
      <p className="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-small-relaxed break-all text-foreground">{hostKey}</p>
      <p className={HINT}>The container's own key, which the snippet read in it. The app signs in there as {user}, and trusts no other key.</p>
    </div>
  );
}
