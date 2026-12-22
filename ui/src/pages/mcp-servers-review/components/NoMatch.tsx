import { PageButtons } from '@/components/skills-page/pageButtons';

// What a demo's list says when a search finds nothing (message), with Clear search
// (onClear), as the Skills page says "No skills match."
//
// Its look is the Skills page's: 13px medium near-black, centred, 48px above and below,
// over the page's quiet button.
interface NoMatchProps {
  message: string;
  onClear: () => void;
}

export function NoMatch({ message, onClear }: NoMatchProps) {
  function handleClear() {
    onClear();
  }

  return (
    <div className="flex flex-col items-center gap-1 py-12 text-center">
      <p className="text-control font-medium text-foreground">{message}</p>
      <button type="button" onClick={handleClear} className={PageButtons.QUIET_SM}>
        Clear search
      </button>
    </div>
  );
}
