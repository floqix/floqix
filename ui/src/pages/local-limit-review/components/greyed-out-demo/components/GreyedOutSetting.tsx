import { useId } from 'react';
import { DisabledLimit } from '../../DisabledLimit';
import { ReasonLine } from '../../ReasonLine';
import { SettingName } from '../../SettingName';
import { SettingsCase } from '../../../lib/settingsCase';

// The app's setting greyed out, and under it, where the line that explains it always is, why,
// and what to do about it.
interface GreyedOutSettingProps {
  settings: SettingsCase;
  onStep: () => void;
}

export function GreyedOutSetting({ settings, onStep }: GreyedOutSettingProps) {
  const noteId = useId();

  return (
    <div className="flex flex-col gap-1">
      <SettingName faded />
      <DisabledLimit noteId={noteId} />
      <ReasonLine id={noteId} reason={SettingsCase.REASON} settings={settings} onStep={onStep} />
    </div>
  );
}
