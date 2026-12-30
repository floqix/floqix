import { useId, type ChangeEvent } from 'react';
import { ProjectDraft } from '../../../lib/projectDraft';

// A project's name as its page's heading, typed straight into, as a task's is on its page, with what
// the page is over it (label), in small grey, and what's wrong under it.
interface PageNameFieldProps {
  draft: ProjectDraft;
  label: string;
  autoFocus: boolean;
}

export function PageNameField({ draft, label, autoFocus }: PageNameFieldProps) {
  const id = useId();
  const problem = draft.problems().name;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    draft.typeName(event.target.value);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-small font-medium text-muted-foreground">{label}</p>
      <input
        autoFocus={autoFocus}
        aria-label="Name"
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        value={draft.name()}
        onChange={handleChange}
        maxLength={ProjectDraft.MAX_NAME}
        autoComplete="off"
        spellCheck={false}
        placeholder="Project name"
        className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-ellipsis text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
      />
      {problem && (
        <p id={`${id}-problem`} role="alert" className="text-small-relaxed text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}
