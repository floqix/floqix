import type { Ref } from 'react';
import type { DraggableAttributes } from '@dnd-kit/core';
import type { ReorderListeners } from '@/lib/interfaces/ReorderListeners';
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
interface ReorderButtonProps extends DraggableAttributes, ReorderListeners {
  ref?: Ref<HTMLButtonElement>;
  disabled?: boolean;
  label?: string;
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
