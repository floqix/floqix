import { useId, type ChangeEvent, type Ref } from 'react';

// As in Existing container's address field (HostAddressField), and New project's
// (NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// Which of the fields is wrong, and why, once Add container has looked.
export type AddressPortProblem = { field: 'address' | 'port'; text: string };

// Where the app reaches a new host, in Add a container's New container, as the user
// asked: the address this computer reaches it at, an IP address or a name, and beside it,
// 96px wide, the port its container's SSH server takes connections on, which the snippet
// publishes it on. Each has its label over it, and under them the hint, or what's wrong
// with one (problem) once Add container has checked them, in red, which marks that
// field. Changes go to onAddressChange and onPortChange, and ref to the address, for the
// popup to focus.
interface AddressPortFieldsProps {
  ref?: Ref<HTMLInputElement>;
  address: string;
  port: string;
  problem: AddressPortProblem | undefined;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
}

export function AddressPortFields({ ref, address, port, problem, onAddressChange, onPortChange }: AddressPortFieldsProps) {
  const id = useId();

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    onAddressChange(event.target.value);
  }

  function handlePortChange(event: ChangeEvent<HTMLInputElement>) {
    onPortChange(event.target.value);
  }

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
            autoComplete="off"
            spellCheck={false}
            placeholder="IP address or name"
            aria-invalid={problem?.field === 'address' ? true : undefined}
            aria-describedby={`${id}-note`}
            className={FIELD}
          />
        </div>
        <div className="flex w-24 shrink-0 flex-col gap-2">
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
      </div>
      <p id={`${id}-note`} className={problem ? PROBLEM : HINT}>
        {problem ? problem.text : "Where this computer reaches it, and the port for its container's SSH server."}
      </p>
    </div>
  );
}
