import { useId, useRef, useState, type ChangeEvent } from 'react';
import { FormStyles } from '@/components/common/lib/formStyles';
import { LimitRadioGroup } from '@/components/project-advanced-section/components/limit-radio-group/LimitRadioGroup';
import { LimitDraft } from '@/components/project-advanced-section/lib/limitDraft';
import type { Project } from '@/lib/bridge';
import type { DemoSessions } from '../../../lib/demoSessions';

// The settings of option B's project (project), the ones its dialog has now, from the same
// parts, but kept as you change them, as a task's page keeps what you type. A name you empty
// comes back as you leave the field.
interface ProjectSettingsTabProps {
  demo: DemoSessions;
  project: Project;
}

export function ProjectSettingsTab({ demo, project }: ProjectSettingsTabProps) {
  const [name, setName] = useState(project.name);
  const [limit, setLimit] = useState(() => LimitDraft.of(project.maxConcurrentSessions));
  const numberRef = useRef<HTMLInputElement>(null);
  const nameId = useId();

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  function handleNameBlur() {
    if (name.trim()) demo.saveProject(project.id, { name: name.trim() });
    else setName(project.name);
  }

  function handleLimitChange(next: LimitDraft) {
    setLimit(next);
    if (next.canSave()) demo.saveProject(project.id, { maxConcurrentSessions: next.limit() });
  }

  return (
    <div className="flex max-w-90 flex-col gap-5 pt-1">
      <div className="flex flex-col gap-2">
        <label htmlFor={nameId} className={FormStyles.LABEL}>
          Name
        </label>
        <input id={nameId} value={name} onChange={handleNameChange} onBlur={handleNameBlur} autoComplete="off" spellCheck={false} className={FormStyles.FIELD} />
      </div>
      <LimitRadioGroup draft={limit} wrong={!limit.canSave()} numberRef={numberRef} onChange={handleLimitChange} />
    </div>
  );
}
