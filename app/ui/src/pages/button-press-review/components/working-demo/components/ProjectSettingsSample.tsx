import { useState } from 'react';
import { FormStyles } from '@/components/common/lib/formStyles';
import { SavedNote } from '@/components/SavedNote';
import { ButtonKinds } from '../../../lib/button-kind/buttonKinds';
import type { PressLook } from '../../../lib/press-look/pressLook';
import { SlowButton } from './SlowButton';

// The foot of a project's Settings tab, on a host: its folder, and Save, which has the host check
// that the folder is there before it says Saved. saysSo says whether Save says it's working.
interface ProjectSettingsSampleProps {
  look: PressLook;
  saysSo: boolean;
}

export function ProjectSettingsSample({ look, saysSo }: ProjectSettingsSampleProps) {
  const [saved, setSaved] = useState(false);

  function handlePress() {
    setSaved(false);
  }

  function handleAnswer() {
    setSaved(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className={FormStyles.LABEL}>Folder</span>
        <span className={`flex items-center ${FormStyles.FIELD}`}>/home/claude/garden</span>
      </div>
      <div className="flex items-center justify-end gap-3">
        <SavedNote saved={saved} />
        <SlowButton look={look} kind={ButtonKinds.PAGE} label="Save" working={saysSo ? 'Saving…' : undefined} onPress={handlePress} onAnswer={handleAnswer} />
      </div>
    </div>
  );
}
