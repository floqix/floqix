import { useState } from 'react';
import { BackgroundDemo } from '../../lib/backgroundDemo';
import { DemoChat } from '../DemoChat';
import { CommandStrip } from './components/CommandStrip';

// Option D: no pill for the commands, but a strip just above the text box with a row for
// each, its last line of output always in view, which opens onto the end of its output.
// A command's line in the conversation opens its row there. The agents pill stays as it
// is.
export function StripDemo() {
  const run = BackgroundDemo.useBackgroundDemo();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <DemoChat
      run={run}
      hint="Click a row in the strip above the text box, or a command's line in the conversation. Stop the dev server, or clear a command that ended."
      aboveBox={<CommandStrip commands={run.commands} open={open} onOpenChange={setOpen} onStop={run.stop} />}
      onOpenCommand={setOpen}
    />
  );
}
