import { DangerTriangle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { FolderMount } from '../lib/folder-mounts/folderMount';

// Says of mount, a whole home folder, that it has more in it than you may mean Claude to read, in
// 12px after an amber triangle, and has the container wait until you've said Mount it anyway, or
// picked another.
interface HomeWarningProps {
  container: DemoContainer;
  mount: FolderMount;
}

export function HomeWarning({ container, mount }: HomeWarningProps) {
  const isAsking = container.folders.needsYes(mount);

  function handleMount() {
    container.folders.mountAnyway(mount);
  }

  return (
    <div className="flex items-start gap-2 text-small-relaxed text-foreground">
      <DangerTriangle size={14} aria-hidden="true" className="mt-[3px] shrink-0 text-caution" />
      <div className="flex min-w-0 flex-col items-start gap-2">
        <p>
          That&apos;s your whole home folder, so Claude could read your SSH keys and other apps&apos; sign-ins.{isAsking && ' Pick a folder inside it instead, if you can.'}
        </p>
        {isAsking && (
          <button type="button" onClick={handleMount} className={DIALOG_BUTTONS_SMALL.secondary}>
            Mount it anyway
          </button>
        )}
      </div>
    </div>
  );
}
