import { useState } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ConcurrencyLimit } from '@/pages/session-limit-review/lib/concurrencyLimit';
import { ProjectSettingsDialog, type LimitControl } from './components/project-settings-dialog/ProjectSettingsDialog';

// The demo's project.
const NAME = 'website';
const FOLDER = '/Users/you/code/website';

// An option's demo: what to try, in 12px grey (hint), over a project's settings dialog with
// the option's setting in it (Control), on the window's grey so its edges show. The dialog
// is open from the start, with Advanced expanded. Closing it leaves, in the middle of the
// grey, how many concurrent sessions the project can run now, and a button that opens it
// again as the app would, with Advanced collapsed. The grey keeps its height, with room for
// the tallest option, so the page under it stays put.
interface SettingsDialogDemoProps {
  hint: string;
  Control: LimitControl;
}

export function SettingsDialogDemo({ hint, Control }: SettingsDialogDemoProps) {
  const [limit, setLimit] = useState<number | null>(null);
  const [dialog, setDialog] = useState<'as-found' | 'closed' | 'reopened'>('as-found');

  function handleOpen() {
    setDialog('reopened');
  }

  function handleClose() {
    setDialog('closed');
  }

  function handleSave(next: number | null) {
    setLimit(next);
    setDialog('closed');
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small text-muted-foreground">{hint}</p>
      <div className="h-[480px] rounded-[12px] bg-sidebar p-4">
        {dialog === 'closed' ? (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <p role="status" className="text-label text-foreground">
              {NAME} can run {ConcurrencyLimit.inWords(limit)}.
            </p>
            <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
              Open Project settings
            </button>
          </div>
        ) : (
          <ProjectSettingsDialog
            name={NAME}
            folder={FOLDER}
            limit={limit}
            Control={Control}
            startOnAdvanced={dialog === 'as-found'}
            onSave={handleSave}
            onClose={handleClose}
          />
        )}
      </div>
    </div>
  );
}
