import { PageButtons } from '@/components/common/lib/pageButtons';

// What a demo's page has in place of its table while there's nothing in it: no projects at all,
// where it says what one is, as New project, over it, is what to do, or none that the search
// finds (searching), with the button that clears it (onClearSearch), as on the Hosts page.
interface NoProjectsProps {
  searching: boolean;
  onClearSearch: () => void;
}

export function NoProjects({ searching, onClearSearch }: NoProjectsProps) {
  function handleClearSearch() {
    onClearSearch();
  }

  return (
    <div className="flex flex-col items-center gap-1 py-12 text-center">
      <p className="text-control font-medium text-foreground">{searching ? 'No projects match.' : 'No projects yet.'}</p>
      {searching ? (
        <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
          Clear search
        </button>
      ) : (
        <p className="max-w-72 text-small text-pretty text-muted-foreground">A project is a folder Claude works in, with sessions of its own.</p>
      )}
    </div>
  );
}
