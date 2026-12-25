import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { SettingName } from '../../SettingName';
import { SettingsCase } from '../../../lib/settingsCase';

// A note in the setting's place, in a grey box: why there's no limit to set, what to do about
// it, and a button that starts on it.
interface NoteSettingProps {
  settings: SettingsCase;
  onStep: () => void;
}

export function NoteSetting({ settings, onStep }: NoteSettingProps) {
  function handleClick() {
    onStep();
  }

  return (
    <div className="flex flex-col gap-2">
      <SettingName />
      <div className="flex flex-col items-start gap-2 rounded-lg bg-secondary p-3">
        <p className="text-control font-medium text-foreground">Limits need a container or an SSH host</p>
        <p className="text-small-relaxed text-muted-foreground">
          This project is on your local machine, so any number of its sessions can run at the same time. {settings.formerLimitNote()} {settings.step}
        </p>
        <button type="button" onClick={handleClick} className={DIALOG_BUTTONS_SMALL.secondary}>
          {settings.action}
        </button>
      </div>
    </div>
  );
}
