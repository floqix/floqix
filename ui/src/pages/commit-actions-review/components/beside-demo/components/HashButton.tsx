import { Check, Copy } from '@mynaui/icons-react';
import { CopiedCheck } from '@/components/common/copy-button/lib/copiedCheck';
import { DemoTooltip } from '@/pages/commit-actions-review/components/DemoTooltip';

// A commit's hash (short, as the panel cuts it) at the top of its view, as a button with a
// copy icon after it: a click copies the whole hash (sha), and a green check takes the
// icon's place for 1.4s, as on the app's CopyButton.
//
// Its look: the hash as it is without the button, 12px in the mono font in grey, with a
// 12px icon 4px after it, 4px in at the sides, so it starts where the plain hash would. It
// darkens and fills as the app's icon buttons do (see IconButton).
interface HashButtonProps {
  sha: string;
  short: string;
}

export function HashButton({ sha, short }: HashButtonProps) {
  const check = CopiedCheck.useCopiedCheck();

  function handleClick() {
    window.clipboard.writeText(sha).then(
      () => check.show(),
      () => {},
    );
  }

  return (
    <DemoTooltip words={check.shown() ? 'Copied' : 'Copy hash'}>
      <button
        type="button"
        aria-label={check.shown() ? 'Copied' : `Copy hash ${short}`}
        onClick={handleClick}
        className="relative isolate inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md px-1 text-small text-muted-foreground outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
      >
        <span className="font-mono">{short}</span>
        {check.shown() ? <Check size={12} aria-hidden="true" className="text-success" /> : <Copy size={12} aria-hidden="true" />}
      </button>
    </DemoTooltip>
  );
}
