import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// Which the demo pretends: a newer version waits, or the app runs the latest.
const STATES = [
  { upToDate: false, label: 'A newer version waits' },
  { upToDate: true, label: 'Up to date' },
] as const;

// The line over a demo: what to try (hint), in grey; a switch between a newer version
// waiting and the app running the latest (upToDate), which reports through
// onUpToDateChange; and Start over, which brings the banner back and closes Settings,
// through onStartOver. The switch is drawn as the Add a host popup's tabs are: 28px, 13px
// medium text, white and raised while pressed, grey otherwise.
interface DemoBarProps {
  hint: string;
  upToDate: boolean;
  onUpToDateChange: (upToDate: boolean) => void;
  onStartOver: () => void;
}

export function DemoBar({ hint, upToDate, onUpToDateChange, onStartOver }: DemoBarProps) {
  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small text-muted-foreground">{hint}</p>
      <div className="flex items-center gap-3">
        <div role="group" aria-label="Pretend" className="grid grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
          {STATES.map((state) => (
            <button
              key={state.label}
              type="button"
              aria-pressed={upToDate === state.upToDate}
              onClick={() => onUpToDateChange(state.upToDate)}
              className={[
                'h-7 cursor-pointer rounded-md px-3 text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                upToDate === state.upToDate
                  ? 'bg-card text-foreground shadow-elevation-sm'
                  : 'text-muted-foreground hover:text-foreground',
              ].join(' ')}
            >
              {state.label}
            </button>
          ))}
        </div>
        <span className="flex-1" />
        <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
          Start over
        </button>
      </div>
    </div>
  );
}
