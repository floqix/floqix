import { useId, type ChangeEvent, type Ref } from 'react';

// As in the New project popup (NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';
const PROBLEM = 'text-small-relaxed text-destructive';

// How the app reaches a host that runs its container already, in Add a container's
// Existing container: localhost, for the container on this computer, with its label, the
// field, and under it hint, or what's wrong with it (problem) once Add container has
// checked it. It takes a line an older host's snippet printed too (see HostLine), but
// doesn't ask for one, as a host's snippet now lets the app in by itself (see New
// container). Each change goes to onChange, and ref to the field, for the popup to focus.
interface HostAddressFieldProps {
  ref?: Ref<HTMLInputElement>;
  value: string;
  hint: string;
  problem: string | undefined;
  onChange: (value: string) => void;
}

export function HostAddressField({ ref, value, hint, problem, onChange }: HostAddressFieldProps) {
  const id = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={LABEL}>
        Address
      </label>
      <input
        ref={ref}
        id={id}
        value={value}
        onChange={handleChange}
        autoComplete="off"
        spellCheck={false}
        placeholder="localhost"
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
