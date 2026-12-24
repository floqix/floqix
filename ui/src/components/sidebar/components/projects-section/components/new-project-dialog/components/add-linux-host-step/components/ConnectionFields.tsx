import { useId, type ChangeEvent, type Ref } from 'react';
import type { ConnectionProblem } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionDetails';

// As in Add a container's address and port (AddressFields). Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const DESCRIPTION = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// Where the app reaches a Linux host, in Add a host: its address, a hostname or an IP address,
// and beside it, 76px wide, the port its SSH server listens on, 22 unless it's another. It
// asks for no username, as the user asked: the user who runs the command on the host is who
// Claude runs as there (see AccessCommand). Each has its label over it, and under them their
// description, or once Connect has checked them, what's wrong with one (problem), in red,
// with that field in red too. Changes go to onAddressChange and onPortChange, and ref to the
// address, for the dialog to focus.
interface ConnectionFieldsProps {
  ref?: Ref<HTMLInputElement>;
  address: string;
  port: string;
  problem: ConnectionProblem | undefined;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
}

export function ConnectionFields({ ref, address, port, problem, onAddressChange, onPortChange }: ConnectionFieldsProps) {
  const id = useId();

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    onAddressChange(event.target.value);
  }

  function handlePortChange(event: ChangeEvent<HTMLInputElement>) {
    onPortChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[minmax(0,1fr)_76px] gap-3">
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
            placeholder="Hostname or IP address"
            aria-invalid={problem?.field === 'address' ? true : undefined}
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
      <p id={`${id}-note`} className={problem ? PROBLEM : DESCRIPTION}>
        {problem ? problem.text : 'The address your local machine reaches it at, and the port its SSH server listens on.'}
      </p>
    </div>
  );
}
