import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Folder } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoFolder } from '../lib/interfaces/DemoFolder';

// A folder, as a row that picks it: its icon, its path in 13px and what's in it in 12px grey under
// that, with a hover fill of 4%. Kept whole for Tailwind to find.
const ROW =
  'flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 text-left outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-interactive-active';

// The system's own folder picker, as a demo stands in for it, over the dialog, with the folders on
// its machine (folders). In the app, Browse… opens the one that your operating system has. A folder
// picked goes to onPick, as does nothing, when it's closed with Cancel or Escape. It gives the focus
// back to what had it, as the system's does.
interface FolderPickerProps {
  folders: readonly DemoFolder[];
  onPick: (path?: string) => void;
}

export function FolderPicker({ folders, onPick }: FolderPickerProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement;
    listRef.current?.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    onPick();
  }

  function handleCancel() {
    onPick();
  }

  return (
    <div onKeyDown={handleKeyDown} className="absolute inset-0 z-40 flex items-center justify-center bg-scrim p-3">
      <div role="dialog" aria-modal="true" aria-label="Choose a folder" className="flex w-full max-w-[400px] flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover shadow-popover">
        <div className="flex flex-col gap-0.5 px-4 pt-4 pb-2">
          <p className="text-control font-semibold text-foreground">Choose a folder</p>
          <p className="text-small text-muted-foreground">In the app, this is your system&apos;s own folder picker.</p>
        </div>
        <div ref={listRef} className="flex flex-col gap-px px-1.5">
          {folders.map((folder) => (
            <FolderRow key={folder.path} folder={folder} onPick={onPick} />
          ))}
        </div>
        <div className="flex justify-end px-4 pt-3 pb-4">
          <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS_SMALL.secondary}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// A folder in the picker (folder), which a click picks (onPick).
interface FolderRowProps {
  folder: DemoFolder;
  onPick: (path: string) => void;
}

function FolderRow({ folder, onPick }: FolderRowProps) {
  function handleClick() {
    onPick(folder.path);
  }

  return (
    <button type="button" onClick={handleClick} className={ROW}>
      <Folder size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-col">
        <span className="text-control text-foreground [overflow-wrap:anywhere]">{folder.path}</span>
        <span className="text-small text-muted-foreground">{folder.about}</span>
      </span>
    </button>
  );
}
