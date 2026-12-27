import type { AriaAttributes, DOMAttributes, Ref } from 'react';
import { Plus } from '@mynaui/icons-react';

// A round + button, such as the one at the start of the row under the text box, which
// opens its add menu (see AddMenu). label names it for screen readers ("Add" unless
// given). It takes a ref and any other prop a button takes, so a menu can open from it:
// Radix's DropdownMenu.Trigger, with asChild, gives it its handlers and its menu's state
// (data-state), which keeps the fill at 7% while the menu is open.
//
// Its look is a quiet round 28px icon button: Myna's 14px plus in the
// chat's grey (64% of near-black). Pointing at it, or keyboard focus, shows a 4% fill
// that starts 4px inside the button and grows to its edge over 150ms, and goes at once
// when the pointer leaves; pressing deepens it to 7%. There is no focus ring.
// It takes a button's handlers, children and aria- props, but not a className or a style,
// as its look is its own.
interface AddButtonProps extends DOMAttributes<HTMLButtonElement>, AriaAttributes {
  ref?: Ref<HTMLButtonElement>;
  label?: string;
  disabled?: boolean;
  title?: string;
}

export function AddButton({ ref, label = 'Add', ...props }: AddButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      {...props}
      className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] data-[state=open]:before:inset-0 data-[state=open]:before:bg-interactive-active data-[state=open]:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
    >
      <Plus size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </button>
  );
}
