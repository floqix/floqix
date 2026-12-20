import { useId, type ChangeEvent, type Ref } from 'react';

// As in the New project popup (NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// How the app reaches a host, in the Add a host popup: localhost, or the line a host's
// snippet printed (see HostLine), with its label, the field, and under it hint, or what's
// wrong with it (problem) once Add host has checked it. Each change goes to onChange, and
// ref to the field, for the popup to focus. With underStep, the field sits under a step
// whose title asks for it, so it shows no label of its own.
interface HostAddressFieldProps {
  ref?: Ref<HTMLInputElement>;
  value: string;
  hint: string;
  problem: string | undefined;
  underStep?: boolean;
  onChange: (value: string) => void;
}

export function HostAddressField({ ref, value, hint, problem, underStep = false, onChange }: HostAddressFieldProps) {
  const id = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-2">
      {!underStep && (
        <label htmlFor={id} className={LABEL}>
          Address
        </label>
      )}
      <input
        ref={ref}
        id={id}
        value={value}
        onChange={handleChange}
        autoComplete="off"
        spellCheck={false}
        placeholder="localhost, or the line the snippet printed"
        aria-label={underStep ? 'Address' : undefined}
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
