import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// The line over a demo: what to try in it (hint), in grey, and Start over, which puts
// the demo back as it began (onStartOver).
interface DemoBarProps {
  hint: string;
  onStartOver: () => void;
}

export function DemoBar({ hint, onStartOver }: DemoBarProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex items-center gap-4">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
