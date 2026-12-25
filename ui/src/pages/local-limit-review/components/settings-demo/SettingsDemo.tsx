import { useState, type ComponentType } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { AdvancedToggle } from '@/components/project-settings-dialog/components/project-settings-form/components/AdvancedToggle';
import { SettingsCase } from '../../lib/settingsCase';
import { CasePicker } from './components/CasePicker';
import { DemoDialog } from './components/DemoDialog';
import { WorkingLimit } from './components/WorkingLimit';

// An option's setting while it's disabled, in the situation settings, whose link calls onStep.
export type DisabledSetting = ComponentType<{ settings: SettingsCase; onStep: () => void }>;

// An option's demo: the situations to pick from (CasePicker), over a project's settings, with
// Advanced expanded to save a click, and in it the option's disabled setting (Setting), or the
// app's own where the project is in a container. Closing the dialog, or following the link,
// leaves what the app would do, and a button that opens the dialog again.
interface SettingsDemoProps {
  Setting: DisabledSetting;
}

export function SettingsDemo({ Setting }: SettingsDemoProps) {
  const [settings, setSettings] = useState(SettingsCase.ALL[0]);
  const [advancedOpen, setAdvancedOpen] = useState(true);
  // What closing the dialog led to, while it's closed.
  const [closed, setClosed] = useState<string>();

  function handlePick(next: SettingsCase) {
    setSettings(next);
    setAdvancedOpen(true);
    setClosed(undefined);
  }

  function handleAdvancedToggle() {
    setAdvancedOpen(!advancedOpen);
  }

  function handleClose() {
    setClosed('The dialog closes.');
  }

  function handleStep() {
    setClosed(`This closes the dialog and opens ${settings.opens}.`);
  }

  function handleReopen() {
    setClosed(undefined);
  }

  return (
    <div className="flex flex-col gap-3">
      <CasePicker picked={settings} onPick={handlePick} />
      <div className="flex min-h-[500px] items-start justify-center rounded-[12px] bg-sidebar p-4">
        {closed ? (
          <div className="flex flex-col items-center gap-3 self-center text-center">
            <p role="status" className="text-label text-foreground">
              {closed}
            </p>
            <button type="button" autoFocus onClick={handleReopen} className={DIALOG_BUTTONS_SMALL.secondary}>
              Open Project settings
            </button>
          </div>
        ) : (
          <DemoDialog onClose={handleClose}>
            <div className="flex flex-col gap-5 px-5 pt-1 pb-2">
              <div className="flex flex-col gap-2">
                <p className="text-control font-semibold text-foreground">Name</p>
                <p className="flex h-8 items-center rounded-md bg-field px-3 text-label text-foreground">website</p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-control font-semibold text-foreground">Folder</p>
                <p className="text-label text-muted-foreground">{settings.inContainer ? '/workspace on build-server' : '/home/you/code/website'}</p>
              </div>
              <div className="flex flex-col gap-2 border-t border-border pt-3">
                <AdvancedToggle open={advancedOpen} limit={settings.inContainer ? 3 : undefined} onToggle={handleAdvancedToggle} />
                {advancedOpen && <div className="pb-1 pl-[22px]">{settings.inContainer ? <WorkingLimit /> : <Setting settings={settings} onStep={handleStep} />}</div>}
              </div>
            </div>
          </DemoDialog>
        )}
      </div>
    </div>
  );
}
