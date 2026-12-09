import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { Host } from '@/lib/bridge';
import type { Problems } from './lib/Problems';

// The longest name a host takes, in characters.
const MAX_NAME = 64;

// An address as host:port: a name or an IP address, a colon, and the port, such as
// 192.168.1.20:7682 or build-box.local:7682.
const ADDRESS = /^[a-z0-9.-]+:\d{1,5}$/i;

// As in the New project popup (NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// The popup that adds a host, while open is set: its name, and its address, where the
// app's container listens on it. Add host, or Enter in a field, checks there's a name and
// an address as host:port, and then hands them to onAdd({ name, address }); otherwise it
// says under the field what's wrong, until that field changes. Cancel, the ✕, Escape or
// a click outside close it through onOpenChange(false). It opens empty, with the name's
// field focused, and when it closes, focus goes to returnFocusTo, such as a field of the
// popup it opened over, unless the keyboard had it somewhere else.
//
// It's the app's popup (Dialog) with its fields, as New project draws them: Name and
// Address. A pairing code comes here with the connection to the host, as does signing
// Claude in there.
interface AddHostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (host: Pick<Host, 'name' | 'address'>) => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
}

export function AddHostDialog({ open, onOpenChange, onAdd, returnFocusTo }: AddHostDialogProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [problems, setProblems] = useState<Problems>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const addressId = useId();

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setName('');
    setAddress('');
    setProblems({});
  }, [open]);

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setProblems(({ name: _, ...rest }) => rest);
  }

  function handleAddressChange(event: ChangeEvent<HTMLInputElement>) {
    setAddress(event.target.value);
    setProblems(({ address: _, ...rest }) => rest);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Problems = {};
    if (!name.trim()) next.name = 'Give the host a name.';
    if (!ADDRESS.test(address.trim())) next.address = 'Write the address as host:port, such as 192.168.1.20:7682.';
    setProblems(next);
    if (next.name || next.address) return;
    onAdd({ name: name.trim(), address: address.trim() });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a host"
      description="Another computer, running the app's container. The sessions of its projects run there."
      focusOnOpen={nameRef}
      returnFocusTo={returnFocusTo}
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={nameId} className={LABEL}>
              Name
            </label>
            <input
              ref={nameRef}
              id={nameId}
              value={name}
              onChange={handleNameChange}
              maxLength={MAX_NAME}
              autoComplete="off"
              spellCheck={false}
              placeholder="build-box"
              aria-invalid={problems.name ? true : undefined}
              aria-describedby={problems.name ? `${nameId}-problem` : undefined}
              className={FIELD}
            />
            {problems.name && (
              <p id={`${nameId}-problem`} className={PROBLEM}>
                {problems.name}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={addressId} className={LABEL}>
              Address
            </label>
            <input
              id={addressId}
              value={address}
              onChange={handleAddressChange}
              autoComplete="off"
              spellCheck={false}
              placeholder="192.168.1.20:7682"
              aria-invalid={problems.address ? true : undefined}
              aria-describedby={`${addressId}-note`}
              className={FIELD}
            />
            <p id={`${addressId}-note`} className={problems.address ? PROBLEM : HINT}>
              {problems.address ?? "The computer's address, and the port the container listens on."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <DialogClose asChild>
            <button type="button" className={DIALOG_BUTTONS.secondary}>
              Cancel
            </button>
          </DialogClose>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            Add host
          </button>
        </div>
      </form>
    </Dialog>
  );
}
