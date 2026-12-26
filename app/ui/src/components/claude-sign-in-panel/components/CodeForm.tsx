import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// Signing Claude in with the code its page shows, for a browser that can't come back by
// itself: a field for the code, in 12px mono, which takes the focus as it comes, but never
// from a field you're typing in, and a near-black Sign in, which hands the code over
// (onSubmit) once there is one. The code works once and for a moment, so the field keeps it
// nowhere.
interface CodeFormProps {
  onSubmit: (code: string) => void;
}

export function CodeForm({ onSubmit }: CodeFormProps) {
  const id = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');

  useEffect(() => {
    if (!document.activeElement?.matches('input, textarea')) fieldRef.current?.focus();
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setCode(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.trim()) onSubmit(code.trim());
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
