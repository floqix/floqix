import { useState, type FormEvent } from 'react';
import { ChevronDown, Link, Monitor, Plus, Servers } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/menuStyles';
import { HostSetup, type HostSystem } from '../lib/hostSetup';
import { AddedNote } from './AddedNote';
import { DemoStage } from './DemoStage';
import { IpField } from './IpField';
import { NewHostSteps } from './NewHostSteps';
import { PanelFrame } from './PanelFrame';

// A row of the menu that's a computer to pick, as in the New project popup's Machine
// menu (MachineSelect). Kept whole for Tailwind to find.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// The popup on show: New project, or one of the two that add a host over it.
type Shown = 'project' | 'existing' | 'new';

// Option C: the New project popup's Machine menu ends with two rows in place of Add a
// host…: Add an existing host…, which opens a popup of the IP address alone, and Set up
// a new host…, which opens one of the three steps on one page (NewHostSteps). Each takes
// New project's place here, as it would open over it. Add host, or Enter in the field,
// checks the address and shows the host added (AddedNote); otherwise it says under the
// field what's wrong. Cancel or the ✕ goes back to New project.
export function MenuDemo() {
  const [shown, setShown] = useState<Shown>('project');
  const [machine, setMachine] = useState('this');
  const [system, setSystem] = useState<HostSystem | undefined>(undefined);
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [added, setAdded] = useState<string | undefined>(undefined);

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = HostSetup.problemWith(address);
    setProblem(found);
    if (!found) setAdded(address.trim());
  }

  function handleBackToProject() {
    setShown('project');
    setSystem(undefined);
    setAddress('');
    setProblem(undefined);
    setAdded(undefined);
  }

  function handleStartOver() {
    handleBackToProject();
    setMachine('this');
  }

  if (added) {
    return (
      <DemoStage>
        <AddedNote address={added} onStartOver={handleStartOver} />
      </DemoStage>
    );
  }

  const footer = (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
      <button type="button" onClick={handleBackToProject} className={DIALOG_BUTTONS.secondary}>
        Cancel
      </button>
      <button type="submit" className={DIALOG_BUTTONS.primary}>
        Add host
      </button>
    </div>
  );

  return (
    <DemoStage>
      {shown === 'project' && (
        <PanelFrame title="New project" description="Its sessions work in its folder, as if Claude Code were started there." onClose={handleStartOver}>
          <div className="flex flex-col gap-3 px-5 pt-1 pb-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-control font-semibold text-foreground">Machine</span>
              <MachineMenu machine={machine} onMachineChange={setMachine} onAdd={setShown} />
            </div>
            <p className="text-small-relaxed text-muted-foreground">Open the Machine menu: its last two rows add a host. The name and folder fields follow here.</p>
          </div>
        </PanelFrame>
      )}
      {shown === 'existing' && (
        <PanelFrame title="Add an existing host" description="A computer that already runs the app's container." narrow onClose={handleBackToProject}>
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
            <div className="flex min-h-0 flex-col gap-5 px-5 pt-1 pb-2">
              <IpField value={address} hint="Its address on your network." problem={problem} onChange={handleAddressChange} />
            </div>
            {footer}
          </form>
        </PanelFrame>
      )}
      {shown === 'new' && (
        <PanelFrame title="Set up a new host" description="A computer to run the app's container, for your projects' sessions." onClose={handleBackToProject}>
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
            <div className="flex min-h-0 flex-col gap-5 px-5 pt-1 pb-2">
              <NewHostSteps system={system} address={address} problem={problem} onSystemChange={setSystem} onAddressChange={handleAddressChange} />
            </div>
            {footer}
          </form>
        </PanelFrame>
      )}
    </DemoStage>
  );
}

// The Machine menu, as New project's (MachineSelect), with a host that's offline, and two
// rows at its end that add a host: Add an existing host… and Set up a new host…, which go
// to onAdd. The computer picked (machine, "this" or "build-box") goes to onMachineChange.
interface MachineMenuProps {
  machine: string;
  onMachineChange: (machine: string) => void;
  onAdd: (shown: Shown) => void;
}

function MachineMenu({ machine, onMachineChange, onAdd }: MachineMenuProps) {
  const Icon = machine === 'this' ? Monitor : Servers;

  function handleAddExisting() {
    onAdd('existing');
  }

  function handleSetUpNew() {
    onAdd('new');
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className={`${DIALOG_BUTTONS.secondary} max-w-[65%]`}>
          <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{machine === 'this' ? 'This computer' : machine}</span>
          <ChevronDown size={16} aria-hidden="true" className="shrink-0 opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={machine} onValueChange={onMachineChange} className="flex flex-col gap-px">
            <DropdownMenu.RadioItem value="this" className={PICK_ROW}>
              <Monitor size={15} aria-hidden="true" />
              This computer
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="build-box" className={PICK_ROW}>
              <Servers size={15} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">build-box</span>
              <span className="shrink-0 text-small text-muted-foreground">Offline</span>
            </DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item onSelect={handleAddExisting} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Link size={15} aria-hidden="true" />
            Add an existing host…
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={handleSetUpNew} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Plus size={15} aria-hidden="true" />
            Set up a new host…
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
