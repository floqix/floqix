import { useId, type ChangeEvent } from 'react';
import { Check } from '@mynaui/icons-react';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/components/StepStatusIcon';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';

// As Add a container's fields look now (AddressPortFields), with room at the address's end
// for what the app found there.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field text-label text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-border';
const LABEL = 'text-control font-semibold text-foreground';

// Where the app reaches the container on another computer: its address, and beside it,
// 76px wide, the port. The app looks for the computer as soon as there's an address, and
// the field says at its end what it found, in 11px: a spinner while it looks, Found after
// a green check once the computer answers, so a wrong address shows before you go to it,
// or No answer yet in grey.
interface AddressFieldsProps {
  setup: PretendSetup;
}

export function AddressFields({ setup }: AddressFieldsProps) {
  const id = useId();
  const { address, port, found } = setup.state();
  const answers = found === 'computer' || found === 'container';

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    setup.changeAddress(event.target.value);
  }

  function handlePortChange(event: ChangeEvent<HTMLInputElement>) {
    setup.changePort(event.target.value);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_76px] gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-address`} className={LABEL}>
          Address
        </label>
        <div className="relative">
          <input
            id={`${id}-address`}
            value={address}
            onChange={handleAddressChange}
            autoComplete="off"
            spellCheck={false}
            placeholder="IP address or name"
            aria-describedby={`${id}-found`}
            className={`${FIELD} pr-28 pl-3`}
          />
          <span id={`${id}-found`} role="status" className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1 text-caption text-muted-foreground">
            {address.trim() && found === 'looking' && (
              <>
                <StepStatusIcon state="running" />
                <span className="sr-only">Looking for it</span>
              </>
            )}
            {address.trim() && answers && (
              <>
                <Check size={12} stroke={2} aria-hidden="true" className="text-success" />
                Found
              </>
            )}
            {address.trim() && found === 'nothing' && 'No answer yet'}
          </span>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-port`} className={LABEL}>
          Port
        </label>
        <input id={`${id}-port`} value={port} onChange={handlePortChange} inputMode="numeric" autoComplete="off" spellCheck={false} className={`${FIELD} px-3`} />
      </div>
    </div>
  );
}
