import { CardButtons } from '../lib/cardButtons';

// The card's Deny, as PermissionPrompt draws it: the grey pill with its key, Esc, on a
// faint darker pill inside it. A click goes to onDeny.
interface DenyButtonProps {
  onDeny: () => void;
}

export function DenyButton({ onDeny }: DenyButtonProps) {
  return (
    <button type="button" onClick={onDeny} className={CardButtons.DENY}>
      Deny
      <kbd className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted">Esc</kbd>
    </button>
  );
}
