import { DeleteButton } from '@/components/common/DeleteButton';

// The trash on a server's row in option B, which shows while you point at the row or move
// to it with the keyboard, and removes the server at once (onRemove). name names the server
// for screen readers, as "Remove github".
//
// Its look is the app's red trash (DeleteButton), fading in over 150ms.
interface RowTrashButtonProps {
  name: string;
  onRemove: () => void;
}

export function RowTrashButton({ name, onRemove }: RowTrashButtonProps) {
  function handleDelete() {
    onRemove();
  }

  return (
    <span className="flex opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 focus-within:opacity-100">
      <DeleteButton label={`Remove ${name}`} onDelete={handleDelete} />
    </span>
  );
}
