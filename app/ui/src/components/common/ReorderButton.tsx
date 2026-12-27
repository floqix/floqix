import type { AriaAttributes, AriaRole, DOMAttributes, Ref } from 'react';
import { GripVertical } from 'lucide-react';

// A drag handle that moves something to another position in a list, such as a queued
// message, made for dnd-kit's sortable lists: give it useSortable's setActivatorNodeRef
// as ref, and its attributes and listeners as props, so a drag starts from it, or from
// the keyboard with Space. label names what it moves for screen readers, such as "Drag to
// reorder queued message", and pointing at it says "Drag to reorder". While disabled it
// takes no drags.
//
// Its look: lucide's 14px grip icon at Myna's 1.5 stroke, in the chat's grey (64% of
// near-black), in a 28px button with no fill, which shows a grabbing hand. There is no
// focus ring.
// It takes a button's handlers and aria- props, with the role and tabIndex dnd-kit's
// attributes give it, but not a className or a style, as its look is its own.
interface ReorderButtonProps extends DOMAttributes<HTMLButtonElement>, AriaAttributes {
  ref?: Ref<HTMLButtonElement>;
  label?: string;
  disabled?: boolean;
  role?: AriaRole;
  tabIndex?: number;
}

export function ReorderButton({ ref, label = 'Drag to reorder', disabled, ...props }: ReorderButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      disabled={disabled}
      aria-label={label}
      title="Drag to reorder"
      className="flex size-7 cursor-grab touch-none items-center justify-center rounded-md text-chat-muted outline-none transition-none active:cursor-grabbing disabled:pointer-events-none"
    >
      <GripVertical size={14} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}
