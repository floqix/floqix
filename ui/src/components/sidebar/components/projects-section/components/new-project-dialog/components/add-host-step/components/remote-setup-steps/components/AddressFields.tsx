import { useId, type ChangeEvent, type Ref } from 'react';
import { Check, Spinner } from '@mynaui/icons-react';
import type { RemoteComputer } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/lib/RemoteComputer';
import { WaitingWords, type FoundComputer } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/lib/waitingWords';
import { LoopAnimation } from '@/lib/loopAnimation';

// The look of a field, as New project's own (NewProjectDialog), with its own room at its
// sides, since the address has what the app found at its end. Kept whole for Tailwind to
// find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';

// Where the app reaches the container on another computer (computer), as the user asked:
// the address this computer reaches it at, an IP address or a name, and beside it, 76px
// wide, the port its container's SSH server takes connections on, which the command
// publishes it on. The app looks for the computer as soon as it has an address, and the
// field says at its end what it found, so a wrong address shows before you go to the
// computer. Under them, in red, what's wrong with one that can't be right, which marks that
// field. Once the app is connected (connected), they can't be changed any more, as the
// container is added. Changes go to onAddressChange and onPortChange, and ref to the
// address, for the popup to focus.
interface AddressFieldsProps {
  ref?: Ref<HTMLInputElement>;
  computer: RemoteComputer;
  connected: boolean;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
}

export function AddressFields({ ref, computer, connected, onAddressChange, onPortChange }: AddressFieldsProps) {
  const id = useId();
  const { address, port, problem } = computer;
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
              placeholder="IP address or name"
              aria-invalid={problem?.field === 'address' ? true : undefined}
              aria-describedby={problem?.field === 'address' ? problemId : undefined}
              className={`${FIELD} pr-28 pl-3`}
            />
            <span role="status" className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1 text-caption text-muted-foreground">
              <FoundMark found={WaitingWords.found(computer)} />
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

// What the app has found of the computer (found), at the end of its address, in 11px grey:
// a spinner while it looks; Found after a green check once the computer answers; and that
// there's no answer yet, or no computer by that name.
interface FoundMarkProps {
  found: FoundComputer | undefined;
}

function FoundMark({ found }: FoundMarkProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (found === 'looking') {
    return (
      <>
        <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        <span className="sr-only">Looking for it</span>
      </>
    );
  }
  if (found === 'found') {
    return (
      <>
        <Check size={12} stroke={2} aria-hidden="true" className="shrink-0 text-success" />
        Found
      </>
    );
  }
  if (found === 'nothing') return 'No answer yet';
  if (found === 'unknown') return 'Not found';
  return null;
}
