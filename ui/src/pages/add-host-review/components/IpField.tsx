import { useId, type ChangeEvent } from 'react';

// As in the New project popup (NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// A host's IP address, as the popups that add one ask for it: its label, the field, and
// under it hint, or what's wrong with it (problem) once Add host has checked it. Each
// change goes to onChange. With underStep, the field sits under a step whose title asks
// for the address, so it shows no label of its own.
interface IpFieldProps {
  value: string;
  hint: string;
  problem: string | undefined;
  underStep?: boolean;
  onChange: (value: string) => void;
}

export function IpField({ value, hint, problem, underStep = false, onChange }: IpFieldProps) {
  const id = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-2">
      {!underStep && (
        <label htmlFor={id} className={LABEL}>
          IP address
        </label>
      )}
      <input
        id={id}
        value={value}
        onChange={handleChange}
        autoComplete="off"
        spellCheck={false}
        placeholder="192.168.1.20"
        aria-label={underStep ? 'IP address' : undefined}
        aria-invalid={problem ? true : undefined}
        aria-describedby={`${id}-note`}
        className={FIELD}
      />
      <p id={`${id}-note`} className={problem ? PROBLEM : HINT}>
        {problem ?? hint}
      </p>
    </div>
  );
}
