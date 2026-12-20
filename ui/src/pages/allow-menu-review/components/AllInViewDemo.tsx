import { useState } from 'react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { CardButtons } from '../lib/cardButtons';
import { AnswerList } from './AnswerList';
import { AskCard } from './AskCard';
import { ChoiceList } from './ChoiceList';
import { Demo } from './Demo';
import { DemoSwitch } from './DemoSwitch';
import { DenyButton } from './DenyButton';

// How the answers are laid out: the other ways to allow as a list over Deny and Allow
// once, or every answer as one list, as Claude Code's extension for VS Code has them.
type Layout = 'buttons' | 'list';

// Option C: no chevron and no menu. Every way to allow is in the card from the start.
// Its switch lays them out as the Claude Code extension for VS Code does.
export function AllInViewDemo() {
  const [layout, setLayout] = useState<Layout>('buttons');

  return (
    <Demo
      hint="Nothing to open: every way to allow is in the card as it comes. Switch to one list to see them as Claude Code's VS Code extension lays them out."
      switches={
        <DemoSwitch
          label="Layout"
          options={[
            { value: 'buttons', label: 'Over the buttons' },
            { value: 'list', label: 'One list, as in VS Code' },
          ]}
          value={layout}
          onChange={setLayout}
        />
      }
      card={(request, onAnswer) => <InViewCard request={request} layout={layout} onAnswer={onAnswer} />}
    />
  );
}

// The card with its answers laid out as layout says: the other ways (ChoiceList) between
// what it asks about and Deny and Allow once, which stay at the bottom right; or all of
// them as one list (AnswerList) in their place.
interface InViewCardProps {
  request: PermissionRequest;
  layout: Layout;
  onAnswer: (decision: PermissionDecision) => void;
}

function InViewCard({ request, layout, onAnswer }: InViewCardProps) {
  if (layout === 'list') {
    return (
      <AskCard request={request} onDeny={() => onAnswer('deny')}>
        <div className="mt-2">
          <AnswerList request={request} onAnswer={onAnswer} />
        </div>
      </AskCard>
    );
  }

  return (
    <AskCard request={request} onDeny={() => onAnswer('deny')}>
      <div className="mt-2">
        <ChoiceList request={request} onAnswer={onAnswer} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        <DenyButton onDeny={() => onAnswer('deny')} />
        <button type="button" data-allow="" onClick={() => onAnswer('allow')} className={CardButtons.ALLOW}>
          Allow once
        </button>
      </div>
    </AskCard>
  );
}
