import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { Tabs } from 'radix-ui';
import { Dialog, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { AppKeyResult, Host } from '@/lib/bridge';
import { AddHostButtonLabel } from './components/AddHostButtonLabel';
import { HostAddressField } from './components/HostAddressField';
import { NewHostSteps } from './components/new-host-steps/NewHostSteps';
import { ConnectionCheck } from './lib/connectionCheck';
import { HostLine } from './lib/hostLine';
import type { HostSystem } from './lib/hostSetup';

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

// How long Add host says Connected before the host is added, in ms.
const HOLD_MS = 650;

// The popup that adds a host, while open is set, in one of two ways, as two tabs across
// its top. Existing host, a computer that already runs the app's container, takes how to
// reach it alone: localhost for the one on this computer, or the line a host's snippet
// printed on another (see HostLine). New host sets one up in three steps on one page
// (NewHostSteps): pick its system, paste the snippet for it there, which starts the
// container and lets in the app's own SSH key (appKey, which the main process makes the
// first time the popup opens), and paste back the line the snippet printed. The two share
// the field, and the system picked stays while you go between them.
//
// Add host, or Enter in the field, checks what's in it, saying under the field what's
// wrong until it changes, and then checks that the app can reach the host
// (ConnectionCheck), as the user picked in a design review: the button turns into a
// spinner and Connecting… (AddHostButtonLabel), the fields take no input, Cancel turns
// into Stop, which ends the check, and beside the buttons a line says each step as it
// comes, and Still trying. once one takes long. Once the host answers, the button says
// Connected for a moment, then the host goes to onAdd, named after its first address, as
// the popup asks for no name, with what reaches it, and the popup that opened this one
// closes them both.
// When the host doesn't answer, the button says Try again, and the line beside it says
// what went wrong, in red, and what to do; changing the address puts the popup back as
// it was. Cancel, the ✕, Escape or a click outside close it through onOpenChange(false),
// which ends a check under way. It opens on Existing host, empty, with the address's
// field focused. When it closes, focus goes to focusOnAdd once it has added the host,
// such as the host's row in the sidebar, and otherwise to returnFocusTo, such as a field
// of the popup it opened over, unless the keyboard had it somewhere else.
//
// It's the app's popup (Dialog), 560px wide, with its tabs in a light grey track under
// the title, 20px in, then what the tab asks, and at the bottom the line, in 12px grey,
// 4px in from the buttons' left, and Cancel and the near-black Add host at the right.
// Signing Claude in on the host comes with the connection to hosts.
interface AddHostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
  focusOnAdd?: RefObject<HTMLElement | null>;
}

export function AddHostDialog({ open, onOpenChange, onAdd, returnFocusTo, focusOnAdd }: AddHostDialogProps) {
  // The tab open: "existing" or "new".
  const [way, setWay] = useState('existing');
  const [system, setSystem] = useState<HostSystem | undefined>(undefined);
  const [address, setAddress] = useState('');
  // What's wrong with the address as an address, once Add host has looked.
  const [problem, setProblem] = useState<string | undefined>(undefined);
  // What the last check was of, which reaches the host, and the name it gives it.
  const [checkedLine, setCheckedLine] = useState('');
  const [checkedName, setCheckedName] = useState('');
  // Whether it has handed over the host, which sends focus to focusOnAdd as it closes.
  const [added, setAdded] = useState(false);
  // The app's public key for the snippets, or what kept it from being made, or nothing
  // until the main process says.
  const [appKey, setAppKey] = useState<AppKeyResult | undefined>(undefined);
  const addressRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const check = ConnectionCheck.useConnectionCheck();
  const state = check.state();
  const busy = state.phase === 'checking' || state.phase === 'connected';

  // Empty each time it opens, before it shows. Closing ends a check under way, but leaves
  // what the popup shows as it fades.
  useLayoutEffect(() => {
    if (!open) {
      if (!added) check.end();
      return;
    }
    setWay('existing');
    setSystem(undefined);
    setAddress('');
    setProblem(undefined);
    setCheckedLine('');
    setCheckedName('');
    setAdded(false);
    check.reset();
  }, [open]);

  // The app's public key, asked for each time it opens, which the main process makes the
  // first time.
  useEffect(() => {
    if (!open) return undefined;
    let current = true;
    void window.hosts.appKey().then((result) => {
      if (current) setAppKey(result);
    });
    return () => {
      current = false;
    };
  }, [open]);

  // Once the host has answered, Add host says so for a moment, then the host is added.
  useEffect(() => {
    if (state.phase !== 'connected' || !open) return undefined;
    const timer = window.setTimeout(() => {
      setAdded(true);
      onAdd({ name: checkedName, address: checkedName, reach: checkedLine });
    }, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [state.phase, open]);

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
    if (state.phase === 'failed') check.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const target = HostLine.read(address);
    if ('problem' in target) {
      setProblem(target.problem);
      return;
    }
    setProblem(undefined);
    const trimmed = address.trim();
    setCheckedLine(trimmed);
    setCheckedName(HostLine.nameOf(target));
    // The fields take no input while the host is checked, so the keyboard waits on Add
    // host, which becomes Try again should the check fail.
    addRef.current?.focus();
    void check.start(trimmed);
  }

  // Cancel closes the popup; while a check is under way, it's Stop, which ends the check.
  // It stays one button, so focus stays on it.
  function handleCancel() {
    if (state.phase === 'checking') check.reset();
    else onOpenChange(false);
  }

  let label: 'add' | 'connecting' | 'connected' | 'retry' = 'add';
  if (state.phase === 'checking') label = 'connecting';
  else if (state.phase === 'connected') label = 'connected';
  else if (state.phase === 'failed') label = 'retry';

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a host"
      description="A computer that runs the app's container, for your projects' sessions."
      wide
      closeDisabled={state.phase === 'connected'}
      focusOnOpen={addressRef}
      returnFocusTo={returnFocusTo}
      focusOnClose={added ? focusOnAdd : undefined}
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <Tabs.Root value={way} onValueChange={setWay} inert={busy} className="flex min-h-0 flex-col">
          <Tabs.List aria-label="Which host" className="mx-5 mt-1 grid shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
            <Tabs.Trigger value="existing" className={TAB}>
              Existing host
            </Tabs.Trigger>
            <Tabs.Trigger value="new" className={TAB}>
              New host
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="existing" tabIndex={-1} className={PANEL}>
            <HostAddressField
              ref={addressRef}
              value={address}
              hint="localhost for the container on this computer, or the line its snippet printed on another."
              problem={problem}
              onChange={handleAddressChange}
            />
          </Tabs.Content>
          <Tabs.Content value="new" tabIndex={-1} className={PANEL}>
            <NewHostSteps
              system={system}
              appKey={appKey}
              address={address}
              problem={problem}
              onSystemChange={setSystem}
              onAddressChange={handleAddressChange}
            />
          </Tabs.Content>
        </Tabs.Root>
        <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
          <p role="status" className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">
            {state.phase === 'checking' && (
              <span key={state.step} className="animate-in fade-in-0 duration-150 motion-reduce:animate-none">
                {state.doing}
                {state.slow && ' Still trying.'}
              </span>
            )}
            {state.phase === 'connected' && `Connected to ${checkedName}.`}
            {state.phase === 'failed' && (
              <span className="animate-in fade-in-0 duration-150 motion-reduce:animate-none">
                <span className="text-destructive">{state.problem.what}</span> {state.problem.fix}
              </span>
            )}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" disabled={state.phase === 'connected'} onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
              {state.phase === 'checking' ? 'Stop' : 'Cancel'}
            </button>
            <button ref={addRef} type="submit" aria-disabled={busy} className={DIALOG_BUTTONS.primary}>
              <AddHostButtonLabel shown={label} />
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
