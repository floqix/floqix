import { useRef, useState, type FormEvent, type Ref } from 'react';
import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { Host } from '@/lib/bridge';
import { AddHostButtonLabel } from './components/AddHostButtonLabel';
import { HostAddressField } from './components/HostAddressField';
import { NewHostSteps, type NewHostProblem } from './components/new-host-steps/NewHostSteps';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import { ConnectionCheck } from './lib/connectionCheck';
import { HostLine } from '@/lib/hostLine';
import { HostSetup, type HostSystem } from './lib/hostSetup';

// What a tab holds: 20px in at the sides and under the tabs, scrolling with a thin
// scrollbar when it's taller than the popup has room for, while the tabs and the
// buttons stay. It's no stop for Tab of its own, as its fields are. Kept whole for
// Tailwind to find.
const PANEL =
  'min-h-0 overflow-y-auto px-5 pt-5 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// Add a container, the step of the New project popup that adds a host, the app's
// container on a computer, as the user asked it be called, under the popup's title, in
// one of two ways, as two tabs across its top. Existing container takes localhost, for
// the app's container on this computer, which the app reaches through docker (see
// HostAddressField). New container sets up another computer in three steps on one page
// (NewHostSteps), as the user asked: where the app reaches it, its address and port; the
// computer's system; and the snippet to run there, which starts the container and lets in
// the app's own SSH key (appKey, which the main process makes the first time it's asked
// for), with a one-time pairing code, made afresh each time the step opens, which the
// container proves to the app the first time it connects. It opens on Existing container,
// empty; addressRef is Existing container's field, for the popup to focus.
//
// Add container, or Enter in a field, checks what the tab open was given, saying under
// the field what's wrong until it changes, and then checks that the app can reach the
// container (ConnectionCheck), as the user picked in a design review: the button turns
// into a spinner and Connecting…, the fields take no input, Back turns into Stop, which
// ends the check, and beside the buttons a line says each step as it comes, and more once
// one takes long. For a new container, the first step waits for it to answer, as its
// snippet may not have run yet, and the second pairs with it. Once the container answers,
// the host goes to onAdd at once, named after its address, as the step asks for no name,
// with what reaches it: localhost, or for a new container, the line with the key the app
// now trusts there. So it's added whatever the popup does next, as pairing spends the
// snippet's code. The button then says Connected for a moment, and onContinue goes on to
// the project. When the container doesn't answer, the button says Try again, and the line
// beside it says what went wrong, in red, and what to do; changing what was given puts
// the step back as it was. Back calls onBack; a check under way ends as the step goes.
//
// Its look: its tabs in a light grey track, 20px in, then what the tab asks, and at the
// bottom the line, in 12px grey, 4px in from the buttons' left, and Back and the
// near-black Add container at the right. Signing Claude in in the container comes with
// the connection to it.
interface AddHostStepProps {
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => void;
  onContinue: () => void;
}

export function AddHostStep({ addressRef, onBack, onAdd, onContinue }: AddHostStepProps) {
  // The tab open: "existing" or "new".
  const [way, setWay] = useState('existing');
  // What Existing container was given, and what's wrong with it, once Add container has
  // looked.
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  // What New container was given: where the app reaches the computer, its system, and the
  // pairing code its snippet carries; and what's wrong with them, once Add container has
  // looked.
  const [hostAddress, setHostAddress] = useState('');
  const [portText, setPortText] = useState(String(HostSetup.PORT));
  const [system, setSystem] = useState<HostSystem | undefined>(undefined);
  const [code] = useState(HostSetup.newCode);
  const [newProblem, setNewProblem] = useState<NewHostProblem | undefined>(undefined);
  // The name the last check gives the container it's of.
  const [checkedName, setCheckedName] = useState('');
  const addRef = useRef<HTMLButtonElement>(null);
  const check = ConnectionCheck.useConnectionCheck();
  const state = check.state();
  // The app's public key for the snippets, or what kept it from being made, or nothing
  // until the main process says.
  const appKey = AppKey.useAppKey();
  const busy = state.phase === 'checking' || state.phase === 'connected';

  // Once the container has answered, Add container says so for a moment, then New project
  // goes on.
  ConnectionCheck.useAfterConnected(state, onContinue);

  // A change to what was given puts the step back as it was before a check that failed.
  function changed() {
    if (state.phase === 'failed') check.reset();
  }

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
    changed();
  }

  function handleHostAddressChange(next: string) {
    setHostAddress(next);
    setNewProblem(undefined);
    changed();
  }

  function handlePortChange(next: string) {
    setPortText(next);
    setNewProblem(undefined);
    changed();
  }

  function handleSystemChange(next: HostSystem) {
    setSystem(next);
    setNewProblem(undefined);
    changed();
  }

  // Checks the container on this computer, or one an older snippet printed the line of,
  // from what Existing container was given, and adds it once it answers.
  async function checkExistingHost() {
    const target = HostLine.read(address);
    if ('problem' in target) {
      setProblem(target.problem);
      return;
    }
    setProblem(undefined);
    const line = address.trim();
    const name = HostLine.nameOf(target);
    setCheckedName(name);
    // The fields take no input while the container is checked, so the keyboard waits on
    // Add container, which becomes Try again should the check fail.
    addRef.current?.focus();
    await check.start(line);
    addIfConnected(name, line);
  }

  // Pairs with the new container at the address and port New container was given, once
  // its snippet has run there, with the code the snippet carries, and adds it once it
  // has.
  async function checkNewHost() {
    const host = HostLine.hostOf(hostAddress);
    const port = HostLine.portOf(portText);
    const found = newHostProblem(host, port);
    setNewProblem(found);
    if (found || !host || port === null) return;
    setCheckedName(host);
    addRef.current?.focus();
    await check.pair({ address: host, port, code });
    addIfConnected(host, '');
  }

  // Adds the container named name once the check has reached it, with what reaches it:
  // the line the check paired with, or else line, as it was given.
  function addIfConnected(name: string, line: string) {
    const now = check.state();
    if (now.phase === 'connected') onAdd({ name, address: name, reach: now.reach ?? line });
  }

  // What's wrong with what New container was given: the address (host, as HostLine reads
  // it), the port, or the system, which the snippet to run needs; or nothing.
  function newHostProblem(host: string | null, port: number | null): NewHostProblem | undefined {
    const typed = hostAddress.trim();
    if (!host) return { field: 'address', text: typed ? `${typed} isn't an address.` : 'Give the address this computer reaches it at.' };
    if (port === null) return { field: 'port', text: 'Give the port as a number from 1 to 65535.' };
    if (!system) return { field: 'system', text: "Pick the computer's system, then run the snippet that shows on it." };
    return undefined;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (way === 'new') void checkNewHost();
    else void checkExistingHost();
  }

  // Back goes back to where the project's sessions run; while a check is under way, it's
  // Stop, which ends the check. It stays one button, so focus stays on it.
  function handleBack() {
    if (state.phase === 'checking') check.reset();
    else onBack();
  }

  let label: 'add' | 'connecting' | 'connected' | 'retry' = 'add';
  if (state.phase === 'checking') label = 'connecting';
  else if (state.phase === 'connected') label = 'connected';
  else if (state.phase === 'failed') label = 'retry';

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <Tabs.Root value={way} onValueChange={setWay} inert={busy} className="flex min-h-0 flex-col">
        <Tabs.List aria-label="Which container" className={`mx-5 mt-1 shrink-0 grid-cols-2 ${TabStyles.LIST}`}>
          <Tabs.Trigger value="existing" className={TabStyles.TAB}>
            Existing container
          </Tabs.Trigger>
          <Tabs.Trigger value="new" className={TabStyles.TAB}>
            New container
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="existing" tabIndex={-1} className={PANEL}>
          <HostAddressField
            ref={addressRef}
            value={address}
            hint="localhost, for the app's container on this computer. For another computer, use New container."
            problem={problem}
            onChange={handleAddressChange}
          />
        </Tabs.Content>
        <Tabs.Content value="new" tabIndex={-1} className={PANEL}>
          <NewHostSteps
            address={hostAddress}
            port={HostLine.portOf(portText) ?? HostSetup.PORT}
            portText={portText}
            system={system}
            appKey={appKey}
            code={code}
            problem={newProblem}
            onAddressChange={handleHostAddressChange}
            onPortChange={handlePortChange}
            onSystemChange={handleSystemChange}
          />
        </Tabs.Content>
      </Tabs.Root>
      <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
        <p role="status" className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">
          {state.phase === 'checking' && (
            <span key={state.step} className="animate-in fade-in-0 duration-150 motion-reduce:animate-none">
              {state.doing}
              {state.slow && ` ${state.still}`}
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
          <button type="button" disabled={state.phase === 'connected'} onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            {state.phase === 'checking' ? 'Stop' : 'Back'}
          </button>
          <button ref={addRef} type="submit" aria-disabled={busy} className={DIALOG_BUTTONS.primary}>
            <AddHostButtonLabel shown={label} />
          </button>
        </div>
      </div>
    </form>
  );
}
