import { BookOpen } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';

// What stands in the place of the skills to pick while the Skills page has none, with the way there
// (onOpen), in the words of the skills list in a chat's + menu.
interface EmptyLibraryProps {
  onOpen: () => void;
}

export function EmptyLibrary({ onOpen }: EmptyLibraryProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-border px-4 py-6 text-center">
      <BookOpen size={20} aria-hidden="true" className="text-passive" />
      <p className="max-w-[40ch] text-control text-pretty text-muted-foreground">No skills yet. Add some on the Skills page, and they'll be here to pick.</p>
      <button type="button" onClick={handleClick} className={PageButtons.SECONDARY_SM}>
        Open Skills
      </button>
    </div>
  );
}
