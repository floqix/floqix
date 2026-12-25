import { ReasonLine } from '../../ReasonLine';
import { SettingName } from '../../SettingName';
import { SettingsCase } from '../../../lib/settingsCase';

// What the project runs, as Folder above it says where, with no controls: Unlimited, and under
// it why that can't change here, and what to do about it.
interface PlainWordsSettingProps {
  settings: SettingsCase;
  onStep: () => void;
}

export function PlainWordsSetting({ settings, onStep }: PlainWordsSettingProps) {
  return (
    <div className="flex flex-col gap-1">
      <SettingName />
      <p className="text-label text-muted-foreground">Unlimited</p>
      <ReasonLine reason={`Limits are ${SettingsCase.REASON.charAt(0).toLowerCase()}${SettingsCase.REASON.slice(1)}`} settings={settings} onStep={onStep} />
    </div>
  );
}
