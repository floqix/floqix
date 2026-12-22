import { BookOpen, Servers } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import { PageButtons } from '@/components/skills-page/pageButtons';

// The page's one Add in option C, which opens a menu of what to add: skills, from a
// folder you pick, as Add skills does today, or an MCP server. Its rows do nothing here.
//
// Its look: the page's main button, and the app's menu under it, its right edges lined
// up, with a 15px icon before each row's words.
export function AddMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className={PageButtons.PRIMARY_SM}>
          Add
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <BookOpen size={15} aria-hidden="true" />
            <span className="min-w-0 truncate">Skills from a folder…</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Servers size={15} aria-hidden="true" />
            <span className="min-w-0 truncate">MCP server…</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
