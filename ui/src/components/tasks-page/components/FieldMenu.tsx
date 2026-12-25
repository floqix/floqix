import type { ReactNode, Ref } from 'react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/lib/menuStyles';

// The colours of a row of the menu, a value to pick: the app's menu row's, with the 7% fill
// of what's picked on the one picked, as New project's Machine has it.
const PICK_COLOURS = `${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// How the button that opens the menu looks (look): a cell of a row, quiet until you point
// at it, as Jira's list edits a field in its cell; a toolbar's button, with a grey fill; or
// the end of a split button, whose fill it shares, an arrow in 20px that darkens on its own.
const LOOKS = {
  cell: 'flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover data-[state=open]:bg-interactive-active',
  toolbar:
    'flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-secondary px-2.5 text-small text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active',
  split:
    'flex h-6 w-5 shrink-0 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground outline-none hover:bg-interactive-active hover:text-foreground focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active data-[state=open]:text-foreground',
};

// A field of a task, or a choice of the Tasks page, picked from a dropdown: the button
// (children) opens the app's menu of what it can be (options, each with its icon, and with
// a note under its name when picking it does more than that), with the one picked (value)
// checked, or none while it's undefined, as for several tasks at once, and the one you pick
// goes to onChange. label names the button for screen readers, such as "Status of T-3: To
// do".
//
// The menu is the app's (see menuStyles): white, from 176 to 320px wide, lined up with the
// button's left end, 4px under it, a name too long for it truncated with an ellipsis. A
// note is in 11px grey, as what each permission mode does is under its name.
interface FieldMenuProps<V> {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  value: V | undefined;
  options: { value: V; label: string; icon?: ReactNode; note?: string }[];
  look: keyof typeof LOOKS;
  onChange: (value: V) => void;
  children: ReactNode;
}

export function FieldMenu<V>({ ref, label, value, options, look, onChange, children }: FieldMenuProps<V>) {
  // Radix hands back the picked row's index in options, as text.
  function handleValueChange(picked: string) {
    const option = options[Number(picked)];
    if (option) onChange(option.value);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button ref={ref} type="button" aria-label={label} className={LOOKS[look]}>
          {children}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-44 origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={String(options.findIndex((option) => option.value === value))} onValueChange={handleValueChange} className="flex flex-col gap-px">
            {options.map((option, index) =>
              option.note ? (
                <DropdownMenu.RadioItem key={index} value={String(index)} className={`${MenuStyles.ROW_WITH_NOTE} ${PICK_COLOURS}`}>
                  <span className="flex h-5 items-center">{option.icon}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{option.label}</span>
                    <span className="text-caption-snug text-muted-foreground">{option.note}</span>
                  </span>
                </DropdownMenu.RadioItem>
              ) : (
                <DropdownMenu.RadioItem key={index} value={String(index)} className={`${MenuStyles.ROW} ${PICK_COLOURS}`}>
                  {option.icon}
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                </DropdownMenu.RadioItem>
              ),
            )}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
