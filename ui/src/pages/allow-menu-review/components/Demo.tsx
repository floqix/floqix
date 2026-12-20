import { Fragment, useState, type ReactNode } from 'react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { DemoAsks, type AskKind } from '../lib/demoAsks';
import { Answered } from './Answered';
import { ChatFrame } from './ChatFrame';
import { DemoBar } from './DemoBar';

// A demo of one option: what to try (hint) and its switches over the bottom of a chat
// (ChatFrame), where the option's card (card, drawn for the ask and handed what to do
// with your answer) waits until you answer it. Then a line says what came of it, until
// Start over, or a switch to the other ask, brings a new card back, closed.
interface DemoProps {
  hint: string;
  switches?: ReactNode;
  card: (request: PermissionRequest, onAnswer: (decision: PermissionDecision) => void) => ReactNode;
}

export function Demo({ hint, switches, card }: DemoProps) {
  const [ask, setAsk] = useState<AskKind>('edit');
  const [decision, setDecision] = useState<PermissionDecision>();
  // Counts the cards shown, so each starts over as it comes.
  const [round, setRound] = useState(0);
  const request = DemoAsks.of(ask);

  function startOver() {
    setDecision(undefined);
    setRound((count) => count + 1);
  }

  function changeAsk(next: AskKind) {
    setAsk(next);
    startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} ask={ask} onAskChange={changeAsk} onStartOver={startOver}>
        {switches}
      </DemoBar>
      <ChatFrame>
        {decision ? <Answered request={request} decision={decision} /> : <Fragment key={round}>{card(request, setDecision)}</Fragment>}
      </ChatFrame>
    </div>
  );
}
