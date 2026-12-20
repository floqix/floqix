import { useState } from 'react';
import { BackgroundDemo } from '../../lib/backgroundDemo';
import { CommandsPill } from '../CommandsPill';
import { DemoChat } from '../DemoChat';
import { CommandsPanel } from './components/CommandsPanel';

// Option C: the commands pill opens the chat's side panel on the commands, each with the
// end of its output, which keeps printing beside the chat while you write. A command's
// line in the conversation opens the panel on that command. The agents pill still opens
// the agent map.
export function SidePanelDemo() {
  const run = BackgroundDemo.useBackgroundDemo();
  const [panelOpen, setPanelOpen] = useState(false);
  // The command last opened from the conversation, and when, so opening it again brings
  // it into view again.
  const [focus, setFocus] = useState<{ id: string; at: number } | null>(null);

  function togglePanel() {
    setPanelOpen((open) => !open);
  }

  function closePanel() {
    setPanelOpen(false);
  }

  function openCommand(id: string) {
    setPanelOpen(true);
    setFocus({ id, at: Date.now() });
  }

  return (
    <DemoChat
      run={run}
      hint="Click the commands pill to open and close the side panel, or a command's line in the conversation. The tests fail after about 14 seconds."
      pill={<CommandsPill commands={run.commands} open={panelOpen} onOpen={togglePanel} />}
      onOpenCommand={openCommand}
      side={panelOpen ? <CommandsPanel commands={run.commands} focus={focus} onStop={run.stop} onClose={closePanel} /> : null}
    />
  );
}
