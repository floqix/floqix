import { useId, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react';
import { Check, Spinner } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import {
  AddressPortFields,
  type AddressPortProblem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/AddressPortFields';
import { SetupSnippet } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/new-host-steps/components/SetupSnippet';
import { SystemPicker } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/new-host-steps/components/SystemPicker';
import {
  HostSetup,
  type HostSystem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';
import type { AppKeyResult, Host } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { LoopAnimation } from '@/lib/loopAnimation';
import { DemoMachineSelect } from '@/pages/new-project-container-review/components/DemoMachineSelect';
import { ProjectFields } from '@/pages/new-project-container-review/components/ProjectFields';
import { DemoConnectionCheck } from '@/pages/new-project-container-review/lib/demoConnectionCheck';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import type { ProjectDraft } from '@/pages/new-project-container-review/lib/projectDraft';
import { SampleProjects } from '@/pages/new-project-container-review/lib/sampleProjects';

// The label of New project's rows. Kept whole for Tailwind to find.
const LABEL = 'text-control font-semibold text-foreground';

// What stands in for the app's public key in the demos' snippets, which no container
// takes.
const DEMO_KEY: AppKeyResult = { key: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDesignReviewDemoKeyNotARealKeyAtAll floqix-demo' };

// What's wrong with the new container's setup, once Create project has looked: the
// address or the port, or that no system is picked yet.
type NewHostProblem = AddressPortProblem | { field: 'system'; text: string };

// What Create project says, for where its wait for a new container is.
type CreateLabel = 'create' | 'connecting' | 'connected';

// What option D's New project asks, in one form that sets a new container up too: the
// Machine row (DemoMachineSelect), whose last row is New container…; while that's picked,
// New container's three steps from Add a container under it, drawn with the app's own
// parts, where the app reaches the computer, its system and the snippet to run on it,
// filled in with the demo's address and Linux, so that trying it takes only its buttons;
// then the project's name, and on this computer its folder (ProjectFields), as the draft
// has them (draft), on this computer, in a container (hosts) or in the new one. The form
// scrolls, with a thin scrollbar, when it's taller than the popup has room for, while the
// buttons stay.
//
// Create project, or Enter in a field, checks what the form was given. On this computer
// or in a container, it hands the project to onCreate at once. In a new container, it
// then waits for the container and pairs with it, through a stand-in for Add a
// container's check (DemoConnectionCheck): the button turns into a spinner and
// Connecting…, the fields take no input, Cancel turns into Stop, and the line beside the
// buttons says each step. Once the container answers, the button says Connected for a
// moment, then the project goes to onCreate with the new container's address, which names
// it. Cancel calls onCancel. nameRef is the name's field, for the popup to focus.
interface ProjectAndHostFormProps {
  draft: ProjectDraft;
  hosts: Host[];
  nameRef?: Ref<HTMLInputElement>;
  onCancel: () => void;
  onCreate: (project: Pick<DemoProject, 'name' | 'path' | 'hostId'>, newHostAddress?: string) => void;
}

export function ProjectAndHostForm({ draft, hosts, nameRef, onCancel, onCreate }: ProjectAndHostFormProps) {
  const machineId = useId();
  // What the new container's setup was given, the pairing code its snippet carries, and
  // what's wrong with them, once Create project has looked.
  const [hostAddress, setHostAddress] = useState(SampleProjects.NEW_HOST_ADDRESS);
  const [portText, setPortText] = useState(String(HostSetup.PORT));
  const [system, setSystem] = useState<HostSystem | undefined>('linux');
  const [code] = useState(HostSetup.newCode);
  const [problem, setProblem] = useState<NewHostProblem | undefined>(undefined);
  // The project waiting on the new container, and the container's address, while Create
  // project waits for it.
  const [waiting, setWaiting] = useState<{ project: Pick<DemoProject, 'name' | 'path' | 'hostId'>; address: string } | undefined>(undefined);
  const createRef = useRef<HTMLButtonElement>(null);
  const check = DemoConnectionCheck.useDemoConnectionCheck();
  const state = check.state();
  const busy = state.phase === 'checking' || state.phase === 'connected';
  const newHost = draft.newHost();
  const host = hosts.find((each) => each.id === draft.hostId());
  const typedHost = HostLine.hostOf(hostAddress);

  DemoConnectionCheck.useAfterConnected(state, () => {
    if (waiting) onCreate(waiting.project, waiting.address);
  });

  const inContainer = newHost || host !== undefined;

  function handleMachineChange(hostId: number | undefined) {
    draft.pickMachine(hostId);
  }

  function handleNewHost() {
    draft.pickNewHost();
  }

  function handleAddressChange(next: string) {
    setHostAddress(next);
    setProblem(undefined);
  }

  function handlePortChange(next: string) {
    setPortText(next);
    setProblem(undefined);
  }

  function handleSystemChange(next: HostSystem) {
    setSystem(next);
    setProblem(undefined);
  }

  // Cancel closes the popup; while Create project waits for the new container, it's Stop,
  // which ends the wait. It stays one button, so focus stays on it.
  function handleCancel() {
    if (state.phase === 'checking') check.stop();
    else onCancel();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const project = draft.project(inContainer);
    if (!newHost) {
      if (project) onCreate(project);
      return;
    }
    const port = HostLine.portOf(portText);
    const typed = hostAddress.trim();
    let found: NewHostProblem | undefined;
    if (!typedHost) found = { field: 'address', text: typed ? `${typed} isn't an address.` : 'Give the address this computer reaches it at.' };
    else if (port === null) found = { field: 'port', text: 'Give the port as a number from 1 to 65535.' };
    else if (!system) found = { field: 'system', text: 'Pick its system, then run the snippet that shows on it.' };
    setProblem(found);
    if (found || !project || !typedHost || port === null) return;
    setWaiting({ project, address: typedHost });
    createRef.current?.focus();
    check.pair(typedHost, port);
  }

  let label: CreateLabel = 'create';
  if (state.phase === 'checking') label = 'connecting';
  else if (state.phase === 'connected') label = 'connected';

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div
        inert={busy}
        className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={machineId} className={LABEL}>
            Machine
          </label>
          <DemoMachineSelect
            id={machineId}
            hosts={hosts}
            hostId={draft.hostId()}
            newHostRow
            newHost={newHost}
            onChange={handleMachineChange}
            onAddHost={handleNewHost}
          />
        </div>
        {newHost && (
          <ol className="flex flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
            <Step number={1} title="Where the app reaches it">
              <AddressPortFields
                address={hostAddress}
                port={portText}
                problem={problem?.field === 'system' ? undefined : problem}
                onAddressChange={handleAddressChange}
                onPortChange={handlePortChange}
              />
            </Step>
            <Step number={2} title="Pick the computer's system">
              <SystemPicker value={system} onChange={handleSystemChange} />
              {problem?.field === 'system' && <p className="text-small-relaxed text-destructive">{problem.text}</p>}
            </Step>
            <Step number={3} title="Run this on the computer" waiting={!system} last>
              {system && (
                <>
                  <SetupSnippet system={system} appKey={DEMO_KEY} code={code} port={HostLine.portOf(portText) ?? HostSetup.PORT} />
                  <p className="text-small-relaxed text-muted-foreground">
                    Then press Create project: the app waits until the container answers, connects, and adds the project in it.
                  </p>
                </>
              )}
            </Step>
          </ol>
        )}
        <ProjectFields draft={draft} inContainer={inContainer} nameRef={nameRef} />
      </div>
      <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
        <p role="status" className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">
          {state.phase === 'checking' && (
            <span key={state.step} className="animate-in fade-in-0 duration-150 motion-reduce:animate-none">
              {state.doing}
            </span>
          )}
          {state.phase === 'connected' && waiting && `Connected to ${waiting.address}.`}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" disabled={state.phase === 'connected'} onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
            {state.phase === 'checking' ? 'Stop' : 'Cancel'}
          </button>
          <button ref={createRef} type="submit" aria-disabled={busy} className={DIALOG_BUTTONS.primary}>
            <CreateButtonLabel shown={label} />
          </button>
        </div>
      </div>
    </form>
  );
}

// A step, as New container draws one (see NewHostSteps): its number in a 20px circle,
// near-black, or outlined in grey while it waits, with its title beside it in 13px
// semibold, near-black or grey, and what it asks (children) under the title, 8px down. A
// 1px grey line runs down from the circle to the next step's, 20px below, but for the
// last.
interface StepProps {
  number: number;
  title: string;
  waiting?: boolean;
  last?: boolean;
  children: ReactNode;
}

function Step({ number, title, waiting = false, last = false, children }: StepProps) {
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col items-center">
        <span
          aria-hidden="true"
          className={[
            'grid size-5 shrink-0 place-items-center rounded-full text-caption font-semibold tabular-nums',
            waiting ? 'border border-border text-muted-foreground' : 'bg-primary text-primary-foreground',
          ].join(' ')}
        >
          {number}
        </span>
        {!last && <span className="my-1 w-px flex-1 bg-border" />}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${last ? '' : 'pb-5'}`}>
        <h3 className={`text-control font-semibold ${waiting ? 'text-muted-foreground' : 'text-foreground'}`}>
          <span className="sr-only">Step {number}: </span>
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}

// Create project's label, as Add container's says how its check goes (see
// AddHostButtonLabel): Create project; a spinner and Connecting…; or a check and
// Connected. All three sit in one place, unseen but the one shown, so the button is
// always as wide as the widest. The one shown fades in over 150ms; the spinner turns, and
// the check pops in from 60% of its size over 200ms. Under reduced motion they change at
// once, and the spinner holds still.
interface CreateButtonLabelProps {
  shown: CreateLabel;
}

function CreateButtonLabel({ shown }: CreateButtonLabelProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <span className="grid">
      <Label shown={shown === 'create'}>Create project</Label>
      <Label shown={shown === 'connecting'}>
        {shown === 'connecting' ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        ) : (
          <span className="size-3.5 shrink-0" />
        )}
        Connecting…
      </Label>
      <Label shown={shown === 'connected'}>
        {shown === 'connected' ? (
          <Check
            size={14}
            stroke={2}
            aria-hidden="true"
            className="shrink-0 animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
          />
        ) : (
          <span className="size-3.5 shrink-0" />
        )}
        Connected
      </Label>
    </span>
  );
}

// One of the labels, in the place they share: seen while shown, and otherwise unseen and
// unheard.
interface LabelProps {
  shown: boolean;
  children: ReactNode;
}

function Label({ shown, children }: LabelProps) {
  return (
    <span
      aria-hidden={!shown}
      className={[
        'col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        shown ? 'opacity-100' : 'opacity-0',
      ].join(' ')}
    >
      {children}
    </span>
  );
}
