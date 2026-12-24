import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';

// The sidebar's Tasks row, under Projects: the word alone, with no chevron, no + and no
// tasks under it, as the user asked, whose click opens the Tasks page in the chat's place
// (see TasksPage), and reports through onOpen, as the Performance row opens its page.
// While the Tasks page is open, or a task's page opened from it (selected), the row is
// selected, as a session's row is while you're in its chat, and screen readers hear it as
// the current page.
//
// As the user asked, tasks are a feature in development (see FeaturesInDevelopment.TASKS):
// until Tasks is turned on in Settings' In development tab, the sidebar has no Tasks row,
// and it comes and goes at once as its switch is flipped.
//
// Its look is the Performance row's (see PerformanceRow), 8px under Projects, as a
// heading is: a 32px row of 14px medium grey text, 10px in, whose text darkens as you
// point at it, tinted 4% with a mouse or keyboard focus. Selected, it takes a 7% tint and
// near-black text.
interface TasksRowProps {
  selected: boolean;
  onOpen: () => void;
}

export function TasksRow({ selected, onOpen }: TasksRowProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();

  function handleClick() {
    onOpen();
  }

  if (!features.isOn(FeaturesInDevelopment.TASKS.id)) return null;

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 mt-2 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">Tasks</span>
    </button>
  );
}
