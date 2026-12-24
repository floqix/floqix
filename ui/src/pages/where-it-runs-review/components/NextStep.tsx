import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// The step a demo goes on to once something is picked, which the review stands in for,
// as only the first step is in question: a dashed box saying what comes next (what), and
// Cancel, which puts the demo back on its first step (onCancel), as closing New project
// would. The popup's back arrow goes back a step.
//
// Its look: the box 20px in from the popup's sides, with a 1px dashed edge, 8px corners,
// and its words in 13px grey, centred; Cancel at the bottom right, as on every step.
interface NextStepProps {
  what: string;
  onCancel: () => void;
}

export function NextStep({ what, onCancel }: NextStepProps) {
  function handleCancel() {
    onCancel();
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className="px-5 pt-1 pb-2">
        <p className="rounded-md border border-dashed border-border-strong px-4 py-6 text-center text-control text-muted-foreground">{what}</p>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
        <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
          Cancel
        </button>
      </div>
    </div>
  );
}
