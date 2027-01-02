import { X } from '@mynaui/icons-react';

// The ✕ that closes an image over the chat, drawn as a dialog's is (see Dialog): a quiet 32px
// button, out of the Tab order, whose name says that Escape closes it too.
interface CloseButtonProps {
  onClose: () => void;
}

export function CloseButton({ onClose }: CloseButtonProps) {
  function handleClick() {
    onClose();
  }

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Close image"
      title="Close (Esc)"
      onClick={handleClick}
      className="relative isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
    >
      <X size={16} aria-hidden="true" />
    </button>
  );
}
