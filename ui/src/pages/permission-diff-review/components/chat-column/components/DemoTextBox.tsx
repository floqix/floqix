import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';

// What stands for the chat's text box, once the permission prompt no longer takes its place:
// drawn as it is (see TextBox), but for its pickers and for typing in it.
export function DemoTextBox() {
  // The button never stops Claude here, so there's nothing to do.
  function handleStop() {}

  return (
    <div className="rounded-2xl border bg-card">
      <p className="mx-7 mt-5 text-prompt text-muted-foreground">Message Claude</p>
      <div className="flex justify-end px-3 pt-2 pb-3">
        <SendButton disabled onStop={handleStop} />
      </div>
    </div>
  );
}
