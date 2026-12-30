import { useId, type ChangeEvent } from 'react';
import { FormStyles } from '@/components/common/lib/formStyles';
import { ProjectDraft } from '../lib/projectDraft';

// A project's Name field, as New project and Project settings have it now. autoFocus is whether it
// takes the focus as it opens, on a page; a dialog focuses its first field itself.
interface NameFieldProps {
  draft: ProjectDraft;
  autoFocus?: boolean;
}

export function NameField({ draft, autoFocus = false }: NameFieldProps) {
  const id = useId();
  const problem = draft.problems().name;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    draft.typeName(event.target.value);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={FormStyles.LABEL}>
        Name
      </label>
      <input
        id={id}
        autoFocus={autoFocus}
        value={draft.name()}
        onChange={handleChange}
        maxLength={ProjectDraft.MAX_NAME}
        autoComplete="off"
        spellCheck={false}
        placeholder="My project"
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        className={FormStyles.FIELD}
      />
      {problem && (
        <p id={`${id}-problem`} className={FormStyles.PROBLEM}>
          {problem}
        </p>
      )}
    </div>
  );
}
