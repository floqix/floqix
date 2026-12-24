import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';

// The sidebar's Hosts row, under Tasks, whose click opens the Hosts page in the chat's
// place (see HostsPage), and reports through onOpen, as the Tasks row opens its page.
// While the Hosts page is open (selected), the row is selected, and screen readers hear it
// as the current page.
//
// Hosts are a feature in development (see FeaturesInDevelopment.HOSTS): until Containers
// and hosts is turned on in Settings' In development tab, the sidebar has no Hosts row.
//
// Its look is the Tasks row's (see TasksRow), 2px under it.
interface HostsRowProps {
  selected: boolean;
  onOpen: () => void;
}

export function HostsRow({ selected, onOpen }: HostsRowProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();

  function handleClick() {
    onOpen();
  }

  if (!features.isOn(FeaturesInDevelopment.HOSTS.id)) return null;

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 mt-0.5 flex h-8 shrink-0 cursor-pointer items-center rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="truncate">Hosts</span>
    </button>
  );
}
