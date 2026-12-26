import { Trash } from '@mynaui/icons-react';

// A button that deletes something, such as a queued message. A click asks to delete it
// through onDelete. label names what it deletes for screen readers, such as "Delete
// queued message", and pointing at it says "Delete". While disabled it fades to half
// strength and takes no clicks. (The trash on a sidebar tab is another button, with a
// look of its own: see SidebarTab's DeleteButton.)
//
// Its look is a red quiet 28px icon button: Myna's 14px trash in the chat's grey (64% of
// near-black), turning the danger red (destructive) on hover or keyboard focus, on a
// fill of that red at 12% (destructive-hover) that starts 4px inside its 8px corners and
// grows to its edge over 150ms, and goes at once when the pointer leaves; pressing
// deepens it to 20% (destructive-active). The colour changes at once. There is no focus
// ring.
interface DeleteButtonProps {
  label?: string;
  disabled?: boolean;
  onDelete: () => void;
}

export function DeleteButton({ label = 'Delete', disabled, onDelete }: DeleteButtonProps) {
  function handleClick() {
    onDelete();
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      aria-label={label}
      title="Delete"
      className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-chat-muted outline-none select-none transition-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-destructive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-destructive hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-destructive focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-destructive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
    >
      <Trash size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </button>
  );
}
