import { ChevronDown, Folder, FolderOff } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/menuStyles';
import { SampleTasks } from '@/pages/task-editing-review/lib/sampleTasks';

// A row of the menu that's a project to pick: the app's menu row (MenuStyles.ROW), with
// the 7% fill of what's picked on the one picked, as New project's Machine has it.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// The button at each size (size): in a popup, 32px tall, as New project's Machine is; on
// a page or a card, 28px, as a page's buttons are. Either takes up to 65% of its row.
const BUTTONS = {
  popup: `${DIALOG_BUTTONS.secondary} max-w-[65%]`,
  page: `${DIALOG_BUTTONS_SMALL.secondary} max-w-[65%]`,
};

// The task's project, picked from a dropdown: No project (projectId null), which leaves
// it for a session under Sessions, or one of the projects, whose number goes to onChange.
// id names the button for the field's label.
//
// Its look is New project's Machine (MachineSelect): a raised grey button showing
// what's picked, with its icon, a folder, or a folder struck through for No project, and
// a chevron at half strength; and under it the app's menu (see menuStyles), at least as
// wide as the button, with No project, then a line, then the projects. In a popup the
// button sits at its row's right, and the menu lines up with its right end; on a page,
// after its label, and the menu lines up with its left end.
interface ProjectSelectProps {
  id?: string;
  projectId: number | null;
  size: keyof typeof BUTTONS;
  onChange: (projectId: number | null) => void;
}

export function ProjectSelect({ id, projectId, size, onChange }: ProjectSelectProps) {
  const name = SampleTasks.projectName(projectId);
  const Icon = name ? Folder : FolderOff;
  const iconSize = size === 'popup' ? 16 : 14;

  // Radix hands back the value of the row picked: "none" or a project's number.
  function handleValueChange(value: string) {
    if (value === 'none') onChange(null);
    else if (SampleTasks.PROJECTS.some((project) => String(project.id) === value)) onChange(Number(value));
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button id={id} type="button" className={BUTTONS[size]}>
          <Icon size={iconSize} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{name ?? 'No project'}</span>
          <ChevronDown size={iconSize} aria-hidden="true" className="shrink-0 opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        {/* The app's menu panel (MenuStyles.PANEL), at least as wide as the button. */}
        <DropdownMenu.Content
          align={size === 'popup' ? 'end' : 'start'}
          sideOffset={6}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={projectId === null ? 'none' : String(projectId)} onValueChange={handleValueChange} className="flex flex-col gap-px">
            <DropdownMenu.RadioItem value="none" className={PICK_ROW}>
              <FolderOff size={15} aria-hidden="true" />
              No project
            </DropdownMenu.RadioItem>
            <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
            {SampleTasks.PROJECTS.map((project) => (
              <DropdownMenu.RadioItem key={project.id} value={String(project.id)} className={PICK_ROW}>
                <Folder size={15} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{project.name}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
