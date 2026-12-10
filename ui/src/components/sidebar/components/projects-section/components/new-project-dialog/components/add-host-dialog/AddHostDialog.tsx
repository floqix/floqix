import { useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { Tabs } from 'radix-ui';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { Host } from '@/lib/bridge';
import { IpField } from './components/IpField';
import { NewHostSteps } from './components/new-host-steps/NewHostSteps';
import { HostSetup, type HostSystem } from './lib/hostSetup';

// A tab: 28px tall, 13px medium text, grey and darkening as you point at it, until it's
// the one open, which is white, with a 1px shadow under it and near-black text. Changes
// ease over 150ms. Keyboard focus shows the app's grey outline 2px out. Kept whole for
// Tailwind to find.
const TAB =
  'h-7 cursor-pointer rounded-md text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevation-sm data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';

// What a tab holds: 20px in at the sides and under the tabs, scrolling with a thin
// scrollbar when it's taller than the popup has room for, while the tabs and the
// buttons stay. It's no stop for Tab of its own, as its fields are. Kept whole for
// Tailwind to find.
const PANEL =
  'min-h-0 overflow-y-auto px-5 pt-5 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// The popup that adds a host, while open is set, in one of two ways, as two tabs across
// its top. Existing host, a computer that already runs the app's container, takes its
// IP address alone. New host sets one up in three steps on one page (NewHostSteps):
// pick its system, paste the snippet for it there, which starts the container, and give
// the IP address the snippet printed. The two share the address, and the system picked
// stays while you go between them. Add host, or Enter in the field, checks the address
// and hands it to onAdd as the host's address and its name too, as the popup asks for
// no name; otherwise it says under the field what's wrong, until the address changes.
// Cancel, the ✕, Escape or a click outside close it through onOpenChange(false). It
// opens on Existing host, empty, with the address's field focused, and when it closes,
// focus goes to returnFocusTo, such as a field of the popup it opened over, unless the
// keyboard had it somewhere else.
//
// It's the app's popup (Dialog), 560px wide, with its tabs in a light grey track under
// the title, 20px in, then what the tab asks, and Cancel and the near-black Add host at
// the bottom right. Signing Claude in on the host comes with the connection to hosts.
interface AddHostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (host: Pick<Host, 'name' | 'address'>) => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
}

export function AddHostDialog({ open, onOpenChange, onAdd, returnFocusTo }: AddHostDialogProps) {
  // The tab open: "existing" or "new".
  const [way, setWay] = useState('existing');
  const [system, setSystem] = useState<HostSystem | undefined>(undefined);
  const [address, setAddress] = useState('');
  // What's wrong with the address, once Add host has checked it.
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const addressRef = useRef<HTMLInputElement>(null);

  // Empty each time it opens, before it shows.
  useLayoutEffect(() => {
    if (!open) return;
    setWay('existing');
    setSystem(undefined);
    setAddress('');
    setProblem(undefined);
  }, [open]);

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = HostSetup.problemWith(address);
    setProblem(found);
    if (found) return;
    const trimmed = address.trim();
    onAdd({ name: trimmed, address: trimmed });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a host"
      description="A computer that runs the app's container, for your projects' sessions."
      wide
      focusOnOpen={addressRef}
      returnFocusTo={returnFocusTo}
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <Tabs.Root value={way} onValueChange={setWay} className="flex min-h-0 flex-col">
          <Tabs.List aria-label="Which host" className="mx-5 mt-1 grid shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
            <Tabs.Trigger value="existing" className={TAB}>
              Existing host
            </Tabs.Trigger>
            <Tabs.Trigger value="new" className={TAB}>
              New host
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="existing" tabIndex={-1} className={PANEL}>
            <IpField ref={addressRef} value={address} hint="It already runs the container." problem={problem} onChange={handleAddressChange} />
          </Tabs.Content>
          <Tabs.Content value="new" tabIndex={-1} className={PANEL}>
            <NewHostSteps system={system} address={address} problem={problem} onSystemChange={setSystem} onAddressChange={handleAddressChange} />
          </Tabs.Content>
        </Tabs.Root>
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
