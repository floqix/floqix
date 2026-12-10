import { CheckCircle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// What a demo shows once it has added a host, in the popup's place: a green check, the
// host's address, what the app does then, and Start over, which calls onStartOver.
interface AddedNoteProps {
  address: string;
  onStartOver: () => void;
}

export function AddedNote({ address, onStartOver }: AddedNoteProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div role="status" className="flex w-[420px] max-w-full flex-col items-center gap-2 rounded-[10px] border border-border-overlay bg-popover p-6 text-center shadow-popover">
      <CheckCircle size={24} aria-hidden="true" className="text-success" />
      <p className="text-body font-semibold text-foreground">Added {address}</p>
      <p className="text-control text-muted-foreground">In the app, the popup closes here, and New project picks the host.</p>
      <div className="pt-2">
        <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS.secondary}>
          Start over
        </button>
      </div>
    </div>
  );
}
