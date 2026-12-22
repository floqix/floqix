import { useId, type ChangeEvent, type ClipboardEvent, type Ref } from 'react';
import { HostLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostLine';
import type { AddressKind } from '@/pages/host-line-review/lib/demoHosts';
import type { FieldProblem, SshLine } from '@/pages/host-line-review/lib/hostParts';

// As the popup's address field (HostAddressField) draws them. Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// A link in a hint, as the snippet's Docker Desktop is drawn: blue and underlined, darker
// while pointed at. Keyboard focus shows the app's grey outline 2px out.
const LINK =
  'cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

// What each kind of address in the line is to the host, at the start of a sentence and
// after a link, and what to do when it isn't how you reach the host.
const STARTS: Record<AddressKind, string> = {
  name: 'Its name on its own network.',
  internet: 'The address the internet sees it at.',
};
const ABOUT: Record<AddressKind, string> = {
  name: 'its name on its own network',
  internet: 'the address the internet sees it at',
};
const ADVICE: Record<AddressKind, string> = {
  name: 'From anywhere else, put the address you reach it at.',
  internet: 'On its own network, put its name there instead.',
};

// An address the line held, with what it is to the host, if that's known.
export type PrintedAddress = { address: string; kind: AddressKind | undefined };

// The fields of the Add a host popup that say how to reach a host, as a demo draws them.
// At first there's the address alone, as the popup has it now: localhost, or the line a
// host's snippet printed, with hint under it. Pasting a whole line in it splits the line
// into its parts (onLinePaste), in place of what was in the field: the address goes in
// the field, and beside it comes the port, both of which you can change; under them, the
// hint says what the address is, from the addresses the line held (printed), and offers
// the others as links that put each in the field; and under that shows the SSH key the
// app will trust there, with the user it signs in as (line), to check. The port and the
// key stay out of the way while the address is localhost, which needs neither. What's
// wrong with a field (problem) takes the hint's place, in red, and marks the field.
// Changes go to onAddressChange and onPortChange, and ref to the address, for the popup
// to focus.
interface HostFieldsProps {
  ref?: Ref<HTMLInputElement>;
  address: string;
  port: string;
  line: SshLine | undefined;
  printed: PrintedAddress[];
  hint: string;
  problem: FieldProblem | undefined;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
  onLinePaste: (line: SshLine) => void;
}

export function HostFields({ ref, address, port, line, printed, hint, problem, onAddressChange, onPortChange, onLinePaste }: HostFieldsProps) {
  const id = useId();
  const target = HostLine.read(address);
  const local = 'kind' in target && target.kind === 'local';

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

  let note = <>{hint}</>;
  if (problem) note = <>{problem.text}</>;
  else if (line && !local) note = <AddressHint address={address} printed={printed} onUse={onAddressChange} />;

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
        {line && !local && (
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
      {line && !local && <KeyBlock user={line.user} hostKey={line.hostKey} />}
    </div>
  );
}

// The hint under the address once a line is split: what the address in the field is to
// the host, by the addresses the line held (printed), then the line's other addresses,
// each a link that puts it in the field (onUse), or, with none, what to do when it isn't
// how you reach the host. When the field holds none of the line's addresses, as once
// you've typed another, it names them all, each a link.
interface AddressHintProps {
  address: string;
  printed: PrintedAddress[];
  onUse: (address: string) => void;
}

function AddressHint({ address, printed, onUse }: AddressHintProps) {
  const current = printed.find((each) => each.address === address.trim());
  if (!current) {
    return (
      <>
        The snippet printed <AddressLinks addresses={printed} onUse={onUse} />.
      </>
    );
  }
  const starts = current.kind ? STARTS[current.kind] : 'As the snippet printed it.';
  const others = printed.filter((each) => each !== current);
  if (others.length === 0) return <>{current.kind ? `${starts} ${ADVICE[current.kind]}` : starts}</>;
  return (
    <>
      {starts} Or use <AddressLinks addresses={others} onUse={onUse} />.
    </>
  );
}

// Addresses from the line, each a link that puts it in the field (onUse), followed by
// what it is to the host: "203.0.113.7, the address the internet sees it at".
interface AddressLinksProps {
  addresses: PrintedAddress[];
  onUse: (address: string) => void;
}

function AddressLinks({ addresses, onUse }: AddressLinksProps) {
  return (
    <>
      {addresses.map((each, index) => (
        <span key={each.address}>
          {index > 0 && ', and '}
          <UseAddress address={each.address} onUse={onUse} />
          {each.kind && `, ${ABOUT[each.kind]}`}
        </span>
      ))}
    </>
  );
}

// An address as a link, which puts it in the field (onUse).
interface UseAddressProps {
  address: string;
  onUse: (address: string) => void;
}

function UseAddress({ address, onUse }: UseAddressProps) {
  function handleClick() {
    onUse(address);
  }

  return (
    <button type="button" onClick={handleClick} className={LINK}>
      {address}
    </button>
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
