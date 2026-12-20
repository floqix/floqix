import { useState } from 'react';
import { BackgroundDemo } from '../../lib/backgroundDemo';
import { CommandCard } from '../CommandCard';
import { CommandsPill } from '../CommandsPill';
import { DemoChat } from '../DemoChat';
import { CommandsDialog } from './components/CommandsDialog';

// Option A: a pill of their own for the commands, beside the agents pill, which opens a
// popup of them, as the agents pill opens the agent map. A command's row there, or its
// line in the conversation, opens its card, with its output and Stop command.
export function PopupDemo() {
  const run = BackgroundDemo.useBackgroundDemo();
  const [listOpen, setListOpen] = useState(false);
  // The command whose card is open, which stays while the card closes, so it fades out
  // whole, and whether it's open.
  const [cardId, setCardId] = useState<string | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const card = run.commands.find((command) => command.id === cardId);

  function openList() {
    setListOpen(true);
  }

  function openCard(id: string) {
    setCardId(id);
    setCardOpen(true);
  }

  return (
    <DemoChat
      run={run}
      hint="Click the commands pill, then a command, or a command's line in the conversation. The tests fail after about 14 seconds."
      pill={<CommandsPill commands={run.commands} open={listOpen} onOpen={openList} />}
      onOpenCommand={openCard}
    >
      <CommandsDialog open={listOpen} onOpenChange={setListOpen} commands={run.commands} onSelect={openCard} />
      {card && <CommandCard open={cardOpen} command={card} onStop={() => run.stop(card.id)} onBack={() => setCardOpen(false)} />}
    </DemoChat>
  );
}
