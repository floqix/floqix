import { ChevronRight, Cog, Pencil, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { SessionLimit } from '@/pages/session-limit-review/lib/sessionLimit';

// A row of the menu that opens another: the app's menu row, kept lit while its menu is
// open.
const OPENS_MENU = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=open]:bg-interactive-hover data-[state=open]:text-foreground data-[state=open]:[&_svg]:text-foreground`;

// A row that's a limit to pick: the app's menu row, with the 7% fill of what's picked on
// the one picked.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground`;

// Option B's ⋯ on a project's row (name), drawn as the app's own (ProjectMenu), with one
// row more, Advanced, under Rename. Pointing at it, or Right on the keyboard, opens a
// second menu beside it: under a small heading, Sessions at once, as the text box's menus
// have theirs, the limits to pick, the one that's set checked (limit). Picking one applies
// it at once (onLimitChange) and closes both. Rename and Delete project do nothing in the
// demo.
interface AdvancedMenuProps {
  name: string;
  limit: number | null;
  onLimitChange: (limit: number | null) => void;
}

export function AdvancedMenu({ name, limit, onLimitChange }: AdvancedMenuProps) {
  // Radix hands back the label of the row picked.
  function handleValueChange(picked: string) {
    const choice = SessionLimit.CHOICES.find((each) => SessionLimit.label(each) === picked);
    if (choice !== undefined) onLimitChange(choice);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Project actions for ${name}`}>
          <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content side="right" align="start" sideOffset={6} collisionPadding={8} className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}>
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Pencil size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Rename</span>
          </DropdownMenu.Item>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger className={OPENS_MENU}>
              <Cog size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">Advanced</span>
              <ChevronRight size={14} aria-hidden="true" />
            </DropdownMenu.SubTrigger>
            <DropdownMenu.Portal>
              <DropdownMenu.SubContent sideOffset={6} alignOffset={-5} collisionPadding={8} className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}>
                <DropdownMenu.Label className="px-2 py-1.5 text-micro-wide text-passive">Sessions at once</DropdownMenu.Label>
                <DropdownMenu.RadioGroup value={SessionLimit.label(limit)} onValueChange={handleValueChange} className="flex flex-col gap-px">
                  {SessionLimit.CHOICES.map((choice) => (
                    <DropdownMenu.RadioItem key={SessionLimit.label(choice)} value={SessionLimit.label(choice)} className={PICK_ROW}>
                      <span className="tabular-nums">{SessionLimit.label(choice)}</span>
                    </DropdownMenu.RadioItem>
                  ))}
                </DropdownMenu.RadioGroup>
              </DropdownMenu.SubContent>
            </DropdownMenu.Portal>
          </DropdownMenu.Sub>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
            <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Delete project</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
