import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// The line over a demo: what to try (hint), in grey, then Start over, which brings back
// every server the demo started with (onStartOver).
interface DemoBarProps {
  hint: string;
  onStartOver: () => void;
}

export function DemoBar({ hint, onStartOver }: DemoBarProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex min-h-7 items-center gap-3">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
