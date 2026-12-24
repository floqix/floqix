import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { DemoPopup } from '@/pages/container-setup-review/components/DemoPopup';
import { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';

// New project on the container (container, its name), the step every option's popup goes
// on to, as the app has it now: it asks only for the project's name, which the demo fills
// in, and hands it to onCreate.
interface NamePopupProps {
  container: string;
  onCreate: (name: string) => void;
  onClose: () => void;
}

export function NamePopup({ container, onCreate, onClose }: NamePopupProps) {
  const id = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(PretendSetup.PROJECT);

  useEffect(() => {
    fieldRef.current?.focus({ preventScroll: true });
    fieldRef.current?.select();
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim()) onCreate(name.trim());
  }

  return (
    <DemoPopup title={`New project on ${container}`} description={`Its sessions run in the container on ${container}, in /workspace.`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex min-h-0 animate-in flex-col duration-150 fade-in-0 motion-reduce:animate-none">
        <div className="flex flex-col gap-2 px-5 pb-2">
          <label htmlFor={id} className="text-control font-semibold text-foreground">
            Name
          </label>
          <input
            ref={fieldRef}
            id={id}
            value={name}
            onChange={handleChange}
            autoComplete="off"
            spellCheck={false}
            placeholder="My project"
            className="h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-border"
          />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
          <button type="button" onClick={onClose} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={!name.trim()} className={DIALOG_BUTTONS.primary}>
            Create project
          </button>
        </div>
      </form>
    </DemoPopup>
  );
}
