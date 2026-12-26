import { Plus } from '@mynaui/icons-react';

// The + button at the top of the sidebar. A click asks for a new session through onAdd;
// the page decides what that means.
//
// Its look is the quiet 24px icon button: a grey 14px icon that turns
// near-black on hover or keyboard focus over 200ms. A fill 4px inside the
// button shows at once and grows to the button's edge over 150ms; it goes
// away at once when the pointer leaves, and darkens from 4% to 7% while
// pressed. There is no focus ring. With reduced motion the fill shows at full
// size without growing. The colours are explained in Sidebar.tsx.
interface NewSessionButtonProps {
  onAdd: () => void;
}

export function NewSessionButton({ onAdd }: NewSessionButtonProps) {
  function handleClick() {
    onAdd();
  }

  return (
    <button
      type="button"
      aria-label="New session"
      onClick={handleClick}
      className="relative isolate inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
    >
      <Plus size={14} aria-hidden="true" />
    </button>
  );
}
