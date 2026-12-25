import { PageButtons } from '@/components/common/lib/pageButtons';

// Under each demo: what happened in each session so far (log), whether the repository is
// trusted (trusted), and New session, which starts the next one (onStartSession), held
// back while a session still waits on you (asking).
interface SessionLogProps {
  log: string[];
  trusted: boolean;
  asking: boolean;
  onStartSession: () => void;
}

export function SessionLog({ log, trusted, asking, onStartSession }: SessionLogProps) {
  function handleClick() {
    onStartSession();
  }

  return (
    <div className="flex flex-col gap-2 border-t pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-small text-muted-foreground">{trusted ? 'floqix is trusted on this container.' : "floqix isn't trusted on this container."}</p>
        <button type="button" disabled={asking} onClick={handleClick} className={PageButtons.SECONDARY_SM}>
          New session
        </button>
      </div>
      {log.length > 0 && (
        <ol className="flex flex-col gap-1">
          {log.map((line, index) => (
            <li key={index} className="text-small text-foreground">
              {line}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
