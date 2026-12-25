import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { TryAgain } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/TryAgain';
import { ConnectionWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/connectionWords';
import type { HostConnectionView } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/HostConnectionView';

// Under Add a host's command, where the app has got to in connecting to the host (view) by
// itself, as the user asked: a line (StepLine), in the words of ConnectionWords, with what to
// know or check under it as a list, in 12px near-black. What keeps the app from ever
// connecting says why, with Try again (onRetry), and once you've gone back from the setup, Try
// again starts it again (onResume). A screen reader hears it as it changes.
interface ConnectionStatusProps {
  view: HostConnectionView;
  onRetry: () => void;
  onResume: () => void;
}

export function ConnectionStatus({ view, onRetry, onResume }: ConnectionStatusProps) {
  const { state, title, detail, notes } = ConnectionWords.line(view);
  const failure = ConnectionWords.failure(view);

  return (
    <div role="status">
      <StepLine state={state} title={title} detail={detail}>
        {notes.length > 0 && (
          <ul className="flex list-disc flex-col gap-0.5 pl-4 text-small-relaxed text-foreground [overflow-wrap:anywhere]">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        )}
        {view.stopped && <TryAgain fix="Try again to go on with this host, or change the address to set up another." onRetry={onResume} />}
        {failure !== undefined && <TryAgain fix={failure} onRetry={onRetry} />}
      </StepLine>
    </div>
  );
}
