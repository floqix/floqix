// The line over the text while the box holds a queued message you're editing: "Editing
// queued message", and at its end "Cancel edit", which calls onCancel, and waits while you
// speak into the box (disabled), so that what you say goes in the message you're editing.
//
// Its look: 12px text in the chat's grey (64% of near-black), 12px in from the box's
// corner. "Cancel edit" is a quiet 24px button: 12px text in that grey, turning
// near-black on hover or keyboard focus over 200ms, on a fill 4px inside the button that
// grows to its edge over 150ms and goes at once when the pointer leaves, 7% while
// pressed. While disabled it fades to half strength. There's no focus ring.
interface EditingQueuedMessageProps {
  disabled: boolean;
  onCancel: () => void;
}

export function EditingQueuedMessage({ disabled, onCancel }: EditingQueuedMessageProps) {
  function handleClick() {
    onCancel();
  }

  return (
    <div className="flex items-center justify-between px-3 pt-3 text-small text-chat-muted">
      <span>Editing queued message</span>
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className="relative isolate inline-flex h-6 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-small whitespace-nowrap text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
      >
        Cancel edit
      </button>
    </div>
  );
}
