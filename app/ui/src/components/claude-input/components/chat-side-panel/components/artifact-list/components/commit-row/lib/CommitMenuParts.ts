import type { DropdownMenu } from 'radix-ui';

// The parts of a Radix menu that a commit's menu rows are drawn with (see CommitMenuItems),
// which the ⋮'s menu (DropdownMenu) and the right-click's (ContextMenu) both have, alike.
export interface CommitMenuParts {
  Item: typeof DropdownMenu.Item;
  Label: typeof DropdownMenu.Label;
  Separator: typeof DropdownMenu.Separator;
}
