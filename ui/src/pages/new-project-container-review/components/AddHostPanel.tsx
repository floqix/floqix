import { useRef, useState, type FormEvent, type Ref } from 'react';
import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { AddHostButtonLabel } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/AddHostButtonLabel';
import { HostAddressField } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/HostAddressField';
import {
  NewHostSteps,
  type NewHostProblem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/new-host-steps/NewHostSteps';
import {
  HostSetup,
  type HostSystem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';
import type { AppKeyResult } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { DemoConnectionCheck } from '@/pages/new-project-container-review/lib/demoConnectionCheck';
import { SampleProjects } from '@/pages/new-project-container-review/lib/sampleProjects';

// What a tab holds, as in Add a container: 20px in at the sides and under the tabs,
// scrolling with a thin scrollbar when it's taller than the popup has room for, while the
// tabs and the buttons stay. Kept whole for Tailwind to find.
const PANEL =
  'min-h-0 overflow-y-auto px-5 pt-5 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]';

// What stands in for the app's public key in the demos' snippets, which no container
// takes.
const DEMO_KEY: AppKeyResult = { key: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDesignReviewDemoKeyNotARealKeyAtAll floqix-demo' };

// What Add a container asks, as a demo draws it in a popup, under its title: the app's
// two tabs, Existing container and New container, drawn with the app's own fields
// (HostAddressField and NewHostSteps), and at the bottom the line that says how the check
// goes, then the button that leaves (leave, Cancel or Back, which calls onLeave, and is
// Stop while the check runs) and Add container. So that trying it takes only its buttons,
// it opens on New container, filled in with an address of the demo's
// (SampleProjects.NEW_HOST_ADDRESS) and Linux.
//
// Add container, or Enter in a field, checks what the tab open was given, as Add a
// container does, then runs a stand-in for its check (DemoConnectionCheck), which says the
// app's steps on the button and the line beside it, and passes each after a moment. Once
// it has, Add container says Connected for a moment, as in the app, then the container's
// name, its address, goes to onAdd. addressRef is New container's address field, for the
// popup to focus.
interface AddHostPanelProps {
  addressRef?: Ref<HTMLInputElement>;
  leave: 'Cancel' | 'Back';
  onLeave: () => void;
  onAdd: (name: string) => void;
}

export function AddHostPanel({ addressRef, leave, onLeave, onAdd }: AddHostPanelProps) {
  // The tab open: "existing" or "new".
  const [way, setWay] = useState('new');
  // What Existing container was given, and what's wrong with it, once Add container has
  // looked.
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  // What New container was given, the pairing code its snippet carries, and what's wrong
  // with them, once Add container has looked.
  const [hostAddress, setHostAddress] = useState(SampleProjects.NEW_HOST_ADDRESS);
  const [portText, setPortText] = useState(String(HostSetup.PORT));
  const [system, setSystem] = useState<HostSystem | undefined>('linux');
  const [code] = useState(HostSetup.newCode);
  const [newProblem, setNewProblem] = useState<NewHostProblem | undefined>(undefined);
  // The name of the container the check is of.
  const [checkedName, setCheckedName] = useState('');
  const addRef = useRef<HTMLButtonElement>(null);
  const check = DemoConnectionCheck.useDemoConnectionCheck();
  const state = check.state();
  const busy = state.phase === 'checking' || state.phase === 'connected';

  DemoConnectionCheck.useAfterConnected(state, () => onAdd(checkedName));

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
  }

  function handleHostAddressChange(next: string) {
    setHostAddress(next);
    setNewProblem(undefined);
  }

  function handlePortChange(next: string) {
    setPortText(next);
    setNewProblem(undefined);
  }

  function handleSystemChange(next: HostSystem) {
    setSystem(next);
    setNewProblem(undefined);
  }

  // Checks the container on this computer, from what Existing container was given.
  function checkExistingHost() {
    const target = HostLine.read(address);
    if ('problem' in target) {
      setProblem(target.problem);
      return;
    }
    setProblem(undefined);
    setCheckedName(HostLine.nameOf(target));
    addRef.current?.focus();
    check.findContainer();
  }

  // Pairs with the new container at the address and port New container was given.
  function checkNewHost() {
    const host = HostLine.hostOf(hostAddress);
    const port = HostLine.portOf(portText);
    const typed = hostAddress.trim();
    let found: NewHostProblem | undefined;
    if (!host) found = { field: 'address', text: typed ? `${typed} isn't an address.` : 'Give the address this computer reaches it at.' };
    else if (port === null) found = { field: 'port', text: 'Give the port as a number from 1 to 65535.' };
    else if (!system) found = { field: 'system', text: 'Pick its system, then run the snippet that shows on it.' };
    setNewProblem(found);
    if (found || !host || port === null) return;
    setCheckedName(host);
    addRef.current?.focus();
    check.pair(host, port);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (way === 'new') checkNewHost();
    else checkExistingHost();
  }

  // Leaves; while the check runs, it's Stop, which ends the check. It stays one button,
  // so focus stays on it.
  function handleLeave() {
    if (state.phase === 'checking') check.stop();
    else onLeave();
  }

  let label: 'add' | 'connecting' | 'connected' = 'add';
  if (state.phase === 'checking') label = 'connecting';
  else if (state.phase === 'connected') label = 'connected';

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
            value={address}
            hint="localhost, for the app's container on this computer. For another computer, use New container."
            problem={problem}
            onChange={handleAddressChange}
          />
        </Tabs.Content>
        <Tabs.Content value="new" tabIndex={-1} className={PANEL}>
          <NewHostSteps
            addressRef={addressRef}
            address={hostAddress}
            port={HostLine.portOf(portText) ?? HostSetup.PORT}
            portText={portText}
            system={system}
            appKey={DEMO_KEY}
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
            </span>
          )}
          {state.phase === 'connected' && `Connected to ${checkedName}.`}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" disabled={state.phase === 'connected'} onClick={handleLeave} className={DIALOG_BUTTONS.secondary}>
            {state.phase === 'checking' ? 'Stop' : leave}
          </button>
          <button ref={addRef} type="submit" aria-disabled={busy} className={DIALOG_BUTTONS.primary}>
            <AddHostButtonLabel shown={label} />
          </button>
        </div>
      </div>
    </form>
  );
}
