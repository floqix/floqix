import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// Signing Claude in with a code, for when the browser can't finish by itself, such as one
// on another computer: a field for the code Claude's page shows, which takes the focus,
// and Sign in, which hands it over (onSubmit) once there is one.
interface CodeFormProps {
  onSubmit: () => void;
}

export function CodeForm({ onSubmit }: CodeFormProps) {
  const id = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');

  useEffect(() => {
    fieldRef.current?.focus({ preventScroll: true });
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setCode(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.trim()) onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <label htmlFor={id} className="sr-only">
        The code from Claude's page
      </label>
      <input
        ref={fieldRef}
        id={id}
        value={code}
        onChange={handleChange}
        autoComplete="off"
        spellCheck={false}
        placeholder="Paste the code"
        className="h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 font-mono text-small text-foreground outline-none placeholder:font-sans placeholder:text-muted-foreground focus-visible:border-border"
      />
      <button type="submit" disabled={!code.trim()} className={DIALOG_BUTTONS.primary}>
        Sign in
      </button>
    </form>
  );
}
