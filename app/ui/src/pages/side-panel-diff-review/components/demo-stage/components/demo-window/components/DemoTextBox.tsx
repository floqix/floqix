import { useEffect, useRef } from 'react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import { PermissionPromptFocus } from '@/components/claude-input/components/text-box/lib/permissionPromptFocus';

// What stands for the chat's text box while no permission prompt takes its place, drawn as it is
// (see TextBox) but for its pickers and for typing in it. While Claude works (working), its button
// stops Claude (onStop). It takes the focus as it comes, unless something else has it, as the box
// does.
interface DemoTextBoxProps {
  working: boolean;
  onStop: () => void;
}

export function DemoTextBox({ working, onStop }: DemoTextBoxProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (PermissionPromptFocus.isFreeForCard()) boxRef.current?.focus({ preventScroll: true });
  }, []);

  function handleStop() {
    onStop();
  }

  return (
    <div ref={boxRef} role="group" aria-label="Text box" tabIndex={-1} className="rounded-2xl border bg-card outline-none">
      <p className="mx-7 mt-5 text-prompt text-muted-foreground">Message Claude</p>
      <div className="flex justify-end px-3 pt-2 pb-3">
        <SendButton disabled={!working} stop={working} label={working ? 'Stop Claude' : undefined} onStop={handleStop} />
      </div>
    </div>
  );
}
