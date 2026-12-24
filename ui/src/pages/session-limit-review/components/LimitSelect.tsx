import { ChevronDown } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/menuStyles';
import { SessionLimit } from '@/pages/session-limit-review/lib/sessionLimit';

// A row of the menu: the app's menu row (MenuStyles.ROW), with the 7% fill of what's
// picked on the one picked.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground`;

// How many sessions may run at once, picked from a dropdown, as the app's other fields
// are (see ProjectSelect): a raised grey button showing what's picked (limit), 32px tall in
// a popup, or 28px on a page (small), and under it, lined up with its right end, the app's
// menu with Unlimited, then a line, then 1 to 10. What you pick goes to onChange. label
// names it for screen readers.
interface LimitSelectProps {
  label: string;
  limit: number | null;
  small?: boolean;
  onChange: (limit: number | null) => void;
}

export function LimitSelect({ label, limit, small = false, onChange }: LimitSelectProps) {
  // Radix hands back the label of the row picked.
  function handleValueChange(picked: string) {
    const choice = SessionLimit.CHOICES.find((each) => SessionLimit.label(each) === picked);
    if (choice !== undefined) onChange(choice);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-label={`${label}: ${SessionLimit.label(limit)}`} className={small ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS.secondary}>
          <span className="tabular-nums">{SessionLimit.label(limit)}</span>
          <ChevronDown size={14} aria-hidden="true" className="shrink-0 opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={16}
          className="z-50 flex w-36 origin-(--radix-dropdown-menu-content-transform-origin) flex-col overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={SessionLimit.label(limit)} onValueChange={handleValueChange} className="flex flex-col gap-px">
            {SessionLimit.CHOICES.map((choice) => (
              <DropdownMenu.RadioItem key={SessionLimit.label(choice)} value={SessionLimit.label(choice)} className={PICK_ROW}>
                <span className="tabular-nums">{SessionLimit.label(choice)}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
