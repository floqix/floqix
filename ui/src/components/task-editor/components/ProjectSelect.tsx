import { ChevronDown, Folder, FolderOff } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/menuStyles';
import type { Project } from '@/lib/bridge';

// A row of the menu that's a project to pick: the app's menu row (MenuStyles.ROW), with
// the 7% fill of what's picked on the one picked.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// The project a task is for, picked from a dropdown: No project (projectId null), which
// leaves the task for a session under Sessions, or one of the projects (projects), whose
// number goes to onChange. A task whose project has gone shows No project. id names the
// button for the field's label.
//
// Its look, as New project's Machine had it before New project asked first where a
// project runs, at a page's size: a raised grey button 28px tall showing what's picked,
// with its 14px icon, a folder, or a folder struck through for No project, and a chevron
// at half strength; and under it, lined up with its left end, the app's menu (see
// menuStyles), at least as wide as the button, with No project, then a line, then the
// projects in the sidebar's order.
interface ProjectSelectProps {
  id: string;
  projects: Project[];
  projectId: number | null;
  onChange: (projectId: number | null) => void;
}

export function ProjectSelect({ id, projects, projectId, onChange }: ProjectSelectProps) {
  const project = projects.find((each) => each.id === projectId);
  const Icon = project ? Folder : FolderOff;

  // Radix hands back the value of the row picked: "none" or a project's number.
  function handleValueChange(value: string) {
    if (value === 'none') onChange(null);
    else if (projects.some((each) => String(each.id) === value)) onChange(Number(value));
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button id={id} type="button" className={`${DIALOG_BUTTONS_SMALL.secondary} max-w-[65%]`}>
          <Icon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{project?.name ?? 'No project'}</span>
          <ChevronDown size={14} aria-hidden="true" className="shrink-0 opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        {/* The app's menu panel (MenuStyles.PANEL), at least as wide as the button. */}
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={project ? String(project.id) : 'none'} onValueChange={handleValueChange} className="flex flex-col gap-px">
            <DropdownMenu.RadioItem value="none" className={PICK_ROW}>
              <FolderOff size={15} aria-hidden="true" />
              No project
            </DropdownMenu.RadioItem>
            {projects.length > 0 && <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />}
            {projects.map((each) => (
              <DropdownMenu.RadioItem key={each.id} value={String(each.id)} className={PICK_ROW}>
                <Folder size={15} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{each.name}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
