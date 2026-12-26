import { Pencil } from '@mynaui/icons-react';

// A button that opens something for editing, such as a queued message in the text box.
// A click asks for the edit through onEdit. label names what it edits for screen
// readers, such as "Edit queued message", and pointing at it says "Edit". While
// disabled it fades to half strength and takes no clicks.
//
// Its look is a quiet 28px icon button: Myna's 14px pencil in the chat's grey (64% of
// near-black), turning near-black on hover or keyboard focus, on a 4% near-black fill
// that starts 4px inside its 8px corners and grows to its edge over 150ms, and goes at
// once when the pointer leaves; pressing deepens it to 7%. The colour changes at once.
// There is no focus ring.
interface EditButtonProps {
  label?: string;
  disabled?: boolean;
  onEdit: () => void;
}

export function EditButton({ label = 'Edit', disabled, onEdit }: EditButtonProps) {
  function handleClick() {
    onEdit();
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      aria-label={label}
      title="Edit"
      className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-chat-muted outline-none select-none transition-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
    >
      <Pencil size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </button>
  );
}
