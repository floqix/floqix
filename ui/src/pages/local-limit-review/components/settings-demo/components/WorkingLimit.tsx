import { useRef, useState } from 'react';
import { LimitRadioGroup } from '@/components/project-settings-dialog/components/project-settings-form/components/limit-radio-group/LimitRadioGroup';
import { LimitDraft } from '@/components/project-settings-dialog/components/project-settings-form/lib/limitDraft';

// The app's own setting for the limit, as a project in a container has it, which every option
// leaves as it is.
export function WorkingLimit() {
  const [draft, setDraft] = useState(() => LimitDraft.of(3));
  const numberRef = useRef<HTMLInputElement>(null);

  return <LimitRadioGroup draft={draft} wrong={!draft.canSave()} numberRef={numberRef} onChange={setDraft} />;
}
