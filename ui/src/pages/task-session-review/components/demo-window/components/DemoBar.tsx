import { PageButtons } from '@/components/common/lib/pageButtons';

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
      <p className="min-w-0 flex-1 text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
        Start over
      </button>
    </div>
  );
}
