import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// The line over a demo: what to try (hint), in grey, and Start over, which takes the demo
// back to how it began, with every experiment off, through onStartOver.
interface DemoBarProps {
  hint: string;
  onStartOver: () => void;
}

export function DemoBar({ hint, onStartOver }: DemoBarProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex items-center gap-3">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
