import { useId, type ChangeEvent, type Ref } from 'react';
import { Check, Spinner } from '@mynaui/icons-react';
import { HostFound } from '@/components/host-setup-steps/lib/address-state/hostFound';
import type { AddressState } from '@/components/host-setup-steps/lib/address-state/addressState';
import { StillLooking } from '@/components/host-setup-steps/lib/address-state/stillLooking';
import type { HostSetupView } from '@/components/host-setup-steps/lib/HostSetupView';
import { FormStyles } from '@/components/common/lib/formStyles';
import { LoopAnimation } from '@/lib/loopAnimation';

// Where the app reaches a host, the first step of setting one up, as the user asked: its
// address, a hostname or an IP address, and beside it, 76px wide, the port of the app's SSH
// server there. The app looks for the host as soon as it has an address, and the field says at
// its end what it found (state), so a wrong address shows before you go to the host. Under
// them, in red, what's wrong with one that can't be right (problem), which marks that field.
// Once the app has connected to the host (connected), they can't be changed any more.
// Changes go to onAddressChange and onPortChange, and ref to the address, for the dialog to
// focus.
interface AddressFieldsProps {
  ref?: Ref<HTMLInputElement>;
  address: string;
  port: string;
  problem?: HostSetupView['problem'];
  state?: AddressState;
  connected: boolean;
  onAddressChange: (address: string) => void;
  onPortChange: (port: string) => void;
}

export function AddressFields({ ref, address, port, problem, state, connected, onAddressChange, onPortChange }: AddressFieldsProps) {
  const id = useId();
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
          <label htmlFor={`${id}-address`} className={FormStyles.LABEL}>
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
              aria-invalid={problem && !problem.onPort ? true : undefined}
              aria-describedby={problem && !problem.onPort ? problemId : undefined}
              className={`${FormStyles.FIELD_SHAPE} pr-28 pl-3`}
            />
            <span role="status" className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1 text-caption text-muted-foreground">
              <AddressStatus state={state} />
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${id}-port`} className={FormStyles.LABEL}>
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
            aria-invalid={problem?.onPort ? true : undefined}
            aria-describedby={problem?.onPort ? problemId : undefined}
            className={FormStyles.FIELD}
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

// What the app has found of the host (state), at the end of its address, in 11px grey: a
// spinner while it looks; Found after a green check once the host is reachable; and that
// there's no answer yet, or that its hostname doesn't resolve.
interface AddressStatusProps {
  state?: AddressState;
}

function AddressStatus({ state }: AddressStatusProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (!state) return null;
  if (state instanceof StillLooking) {
    return (
      <>
        <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        <span className="sr-only">{state.words()}</span>
      </>
    );
  }
  if (state instanceof HostFound) {
    return (
      <>
        <Check size={12} stroke={2} aria-hidden="true" className="shrink-0 text-success" />
        {state.words()}
      </>
    );
  }
  return state.words();
}
