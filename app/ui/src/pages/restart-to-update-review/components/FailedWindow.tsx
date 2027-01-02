import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoVersions } from '../lib/demoVersions';
import type { SceneProps } from '../lib/interfaces/SceneProps';
import { SmallWindow } from './SmallWindow';

// The small window once the new version couldn't be installed and nothing has opened Floqix again.
export function FailedWindow({ run }: SceneProps) {
  function handleOpen() {
    run.openFloqix();
  }

  return (
    <SmallWindow title={`Couldn't install Floqix ${DemoVersions.NEW}`} text={`You still have ${DemoVersions.OLD}.`}>
      <div className="flex w-full justify-end">
        <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.primary}>
          Open Floqix
        </button>
      </div>
    </SmallWindow>
  );
}
