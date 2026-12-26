import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';

// The sidebar's All projects row, between Projects and Tasks, whose click opens the Projects page
// in the chat's place (see ProjectsPage), and reports through onOpen, as the Tasks row opens its
// page. While the Projects page is open (selected), the row is selected, and screen readers hear
// it as the current page.
//
// The page is a feature in development (see FeaturesInDevelopment.PROJECTS): until Projects page
// is turned on in Settings' In development tab, the sidebar has no All projects row.
//
// Its look is the Tasks row's (see TasksRow).
interface AllProjectsRowProps {
  selected: boolean;
  onOpen: () => void;
}

export function AllProjectsRow({ selected, onOpen }: AllProjectsRowProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();

  function handleClick() {
    onOpen();
  }

  if (!features.isOn(FeaturesInDevelopment.PROJECTS.id)) return null;

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">All projects</span>
    </button>
  );
}
