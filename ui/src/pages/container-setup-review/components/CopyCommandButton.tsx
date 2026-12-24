import { Check, Copy } from '@mynaui/icons-react';
import { CopiedCheck } from '@/components/common/lib/copiedCheck';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoCommand } from '@/pages/container-setup-review/lib/demoCommand';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';

// Copies the command to start the container with: a near-black button until you've copied
// it, as it's the next thing to do, and a grey one after, when it's the app that waits. It
// has a popup's own size at the foot of one (large), or its smaller size in the command's
// box, and says Copied, with a check, for a moment after. A demo copies a line that says it
// was one, not the command (see DemoCommand.COPIED).
interface CopyCommandButtonProps {
  setup: PretendSetup;
  large?: boolean;
}

export function CopyCommandButton({ setup, large = false }: CopyCommandButtonProps) {
  const check = CopiedCheck.useCopiedCheck();
  const copied = check.shown();
  const buttons = large ? DIALOG_BUTTONS : DIALOG_BUTTONS_SMALL;

  function handleClick() {
    window.clipboard.writeText(DemoCommand.COPIED).then(
      () => {
        check.show();
        setup.commandCopied();
      },
      () => {},
    );
  }

  return (
    <button type="button" onClick={handleClick} className={setup.state().copied ? buttons.secondary : buttons.primary}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {/* Both words keep their room, so the button doesn't change width as they swap. */}
      <span className="grid">
        <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>{large ? 'Copy the command' : 'Copy'}</span>
        <span className={`col-start-1 row-start-1 text-left ${copied ? '' : 'invisible'}`}>Copied</span>
      </span>
    </button>
  );
}
