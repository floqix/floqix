import { useId, type ChangeEvent, type Ref } from 'react';
import type { ConnectionProblem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionDetails';

// As in Add a container's address and port (AddressPortFields). Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// Where the app reaches a Linux host, in Add a host: the address this computer reaches it
// at, an IP address or a name; beside it, 112px wide, the user Claude runs as there; and
// then, 76px wide, the port its SSH server answers on, 22 unless it's another. Each has its
// label over it, and under them the hint, or what's wrong with one (problem) once Connect
// has checked them, in red, which marks that field. Changes go to onAddressChange,
// onUserChange and onPortChange, and ref to the address, for the popup to focus.
interface ConnectionFieldsProps {
  ref?: Ref<HTMLInputElement>;
  address: string;
  user: string;
  port: string;
  problem: ConnectionProblem | undefined;
  onAddressChange: (address: string) => void;
  onUserChange: (user: string) => void;
  onPortChange: (port: string) => void;
}

export function ConnectionFields({ ref, address, user, port, problem, onAddressChange, onUserChange, onPortChange }: ConnectionFieldsProps) {
  const id = useId();

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    onAddressChange(event.target.value);
  }

  function handleUserChange(event: ChangeEvent<HTMLInputElement>) {
    onUserChange(event.target.value);
  }

  function handlePortChange(event: ChangeEvent<HTMLInputElement>) {
    onPortChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[minmax(0,1fr)_112px_76px] gap-3">
        <div className="flex min-w-0 flex-col gap-2">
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
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-user`} className={LABEL}>
            User
          </label>
          <input
            id={`${id}-user`}
            value={user}
            onChange={handleUserChange}
            autoComplete="off"
            spellCheck={false}
            placeholder="Your user there"
            aria-invalid={problem?.field === 'user' ? true : undefined}
            aria-describedby={`${id}-note`}
            className={FIELD}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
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
        {problem ? problem.text : 'Its name or IP address, and the user Claude runs as there.'}
      </p>
    </div>
  );
}
