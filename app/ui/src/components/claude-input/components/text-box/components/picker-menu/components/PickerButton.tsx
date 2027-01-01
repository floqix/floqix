import type { AriaAttributes, DOMAttributes, Ref } from 'react';
import { ChevronDown } from '@mynaui/icons-react';

// A button in the row under the text box that opens a menu of choices, drawn as the
// permission mode picker's button is (see PermissionModePicker): 28px tall, what it says
// (children) in grey 13px text, then a 13px chevron that turns over while the menu is
// open. Hovering, or keyboard focus, shows a 4% fill that starts 4px inside the button
// and grows to its edge over 150ms, and goes at once when the pointer leaves; pressing,
// or the open menu, deepens it to 7% and darkens the text. There is no focus ring. In a
// row under 28rem wide, a container, it's 6px in at its sides rather than 8, to leave its
// words more room, and in one that's out of room, it has no chevron (see FittedRow). It can
// shrink, so words too long for a whole line are truncated rather than overflowing. It
// takes a ref, an ID, a title, whether it's disabled, ARIA's attributes and the events a
// button has, as Radix's DropdownMenu.Trigger, with asChild, hands them on to open its menu
// from it, but no classes or style of another's.
interface PickerButtonProps extends AriaAttributes, DOMAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>;
  id?: string;
  title?: string;
  disabled?: boolean;
}

export function PickerButton({ ref, children, ...props }: PickerButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      className="group relative isolate inline-flex h-7 min-w-0 cursor-pointer items-center gap-1 rounded-lg text-control whitespace-nowrap text-muted-foreground outline-none select-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] data-[state=open]:text-foreground data-[state=open]:before:inset-0 data-[state=open]:before:bg-interactive-active data-[state=open]:before:opacity-100 motion-reduce:before:inset-0 motion-reduce:before:transition-none! @md:px-2 @max-md:px-1.5"
    >
      {children}
      <ChevronDown size={13} aria-hidden="true" className="shrink-0 group-data-[state=open]:rotate-180 in-data-[without~=arrows]:hidden" />
    </button>
  );
}
