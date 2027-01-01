import { useRef } from 'react';
import { Plus } from '@mynaui/icons-react';
import { FormStyles } from '@/components/common/lib/formStyles';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { FolderMount } from '../lib/folder-mounts/folderMount';
import { FolderRow } from './FolderRow';

// The folders to mount in a demo's container, any number of them: a heading, unless the step they're
// in is titled for them already (titled), with Add a folder beside it, and a row for each
// (FolderRow), 12px apart. Under the heading, while there are none, what that means; and once there
// are some, what Claude may do with them, and that adding one later recreates the container.
interface FolderListProps {
  container: DemoContainer;
  titled?: boolean;
}

export function FolderList({ container, titled = false }: FolderListProps) {
  const addRef = useRef<HTMLButtonElement>(null);
  const { folders, machine } = container;
  const mounts = folders.mounts().all();

  function handleAdd() {
    folders.add();
  }

  function handleRemove(mount: FolderMount) {
    folders.remove(mount.id);
    addRef.current?.focus({ preventScroll: true });
  }

  return (
    <section aria-label={titled ? undefined : 'Folders'} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        {titled ? <span /> : <h4 className={FormStyles.LABEL}>Folders</h4>}
        <button ref={addRef} type="button" onClick={handleAdd} className={PageButtons.SECONDARY_SM}>
          <Plus size={14} aria-hidden="true" className="shrink-0" />
          Add a folder
        </button>
      </div>
      {mounts.length === 0 && (
        <p className={FormStyles.HINT}>
          None, so Claude sees only the container. Add one to have Claude work on files that are on {machine.name}.
        </p>
      )}
      {mounts.length > 0 && (
        <div className="flex flex-col gap-3">
          {mounts.map((mount, index) => (
            <FolderRow key={mount.id} container={container} mount={mount} number={index + 1} onRemove={() => handleRemove(mount)} />
          ))}
          <p className={FormStyles.HINT}>
            Claude can change what&apos;s in these folders, unless they&apos;re read-only. Adding another later recreates the container, so start with the one that holds your projects.
          </p>
        </div>
      )}
    </section>
  );
}
