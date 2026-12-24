import { useId, type ChangeEvent, type Ref } from 'react';
import { Check, Spinner } from '@mynaui/icons-react';
import type { RemoteHostView } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/lib/RemoteHostView';
import { WaitingWords, type HostLookup } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/lib/waitingWords';
import { LoopAnimation } from '@/lib/loopAnimation';

// The look of a field, as New project's own (NewProjectDialog), with its own room at its
// sides, since the address has what the app found at its end. Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';

// Where the app reaches the container on a remote host (host), as the user asked: the
// host's address, a hostname or an IP address, and beside it, 76px wide, the port of the
// host that the command publishes the container's SSH server on. The app looks for the host
// as soon as it has an address, and the field says at its end what it found, so a wrong
// address shows before you go to the host. Under them, in red, what's wrong with one that
// can't be right, which marks that field. Once the app is connected (connected), they can't
// be changed any more, as the container is added. Changes go to onAddressChange and
// onPortChange, and ref to the address, for the dialog to focus.
interface AddressFieldsProps {
  ref?: Ref<HTMLInputElement>;
  host: RemoteHostView;
  connected: boolean;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
}

export function AddressFields({ ref, host, connected, onAddressChange, onPortChange }: AddressFieldsProps) {
  const id = useId();
  const { address, port, problem } = host;
  const problemId = problem ? `${id}-problem` : undefined;

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    onAddressChange(event.target.value);
  }

  function handlePortChange(event: ChangeEvent<HTMLInputElement>) {
    onPortChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-[minmax(0,1fr)_76px] gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${id}-address`} className={LABEL}>
            Address
          </label>
          <div className="relative">
            <input
              ref={ref}
              id={`${id}-address`}
              value={address}
              onChange={handleAddressChange}
              readOnly={connected}
              autoComplete="off"
              spellCheck={false}
              placeholder="Hostname or IP address"
              aria-invalid={problem?.field === 'address' ? true : undefined}
              aria-describedby={problem?.field === 'address' ? problemId : undefined}
              className={`${FIELD} pr-28 pl-3`}
            />
            <span role="status" className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1 text-caption text-muted-foreground">
              <LookupStatus lookup={WaitingWords.lookup(host)} />
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${id}-port`} className={LABEL}>
            Port
          </label>
          <input
            id={`${id}-port`}
            value={port}
            onChange={handlePortChange}
            readOnly={connected}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={problem?.field === 'port' ? true : undefined}
            aria-describedby={problem?.field === 'port' ? problemId : undefined}
            className={`${FIELD} px-3`}
          />
        </div>
      </div>
      {problem && (
        <p id={problemId} className="text-small-relaxed text-destructive [overflow-wrap:anywhere]">
          {problem.text}
        </p>
      )}
    </div>
  );
}

// What the app has found of the host (lookup), at the end of its address, in 11px grey: a
// spinner while it looks; Found after a green check once the host is reachable; and that
// there's no answer yet, or that its hostname doesn't resolve.
interface LookupStatusProps {
  lookup: HostLookup | undefined;
}

function LookupStatus({ lookup }: LookupStatusProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (lookup === 'looking') {
    return (
      <>
        <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        <span className="sr-only">Looking for it</span>
      </>
    );
  }
  if (lookup === 'found') {
    return (
      <>
        <Check size={12} stroke={2} aria-hidden="true" className="shrink-0 text-success" />
        Found
      </>
    );
  }
  if (lookup === 'no-answer') return 'No answer yet';
  if (lookup === 'unresolved') return 'Not found';
  return null;
}
