import { useId, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { CardButtons } from '../lib/cardButtons';
import { AskCard } from './AskCard';
import { ChoiceList } from './ChoiceList';
import { Demo } from './Demo';
import { DemoSwitch } from './DemoSwitch';
import { DenyButton } from './DenyButton';

// Where the list opens in the card: between what the card is about and its buttons, or
// under the buttons.
type ListPlace = 'above' | 'under';

// Option B: the chevron opens the other ways to allow in the card itself, which grows to
// make room, rather than in a menu over the chat. Its switch tries them under the
// buttons, where you'd look for them, though the buttons then move up.
export function OpensInCardDemo() {
  const [place, setPlace] = useState<ListPlace>('above');

  return (
    <Demo
      hint="Open the chevron: the card grows, and the other ways to allow appear in it, by the buttons. Try both places, and close it again."
      switches={
        <DemoSwitch
          label="They open"
          options={[
            { value: 'above', label: 'Above the buttons' },
            { value: 'under', label: 'Under the buttons' },
          ]}
          value={place}
          onChange={setPlace}
        />
      }
      card={(request, onAnswer) => <OpeningCard request={request} place={place} onAnswer={onAnswer} />}
    />
  );
}

// The card, with the list (ChoiceList) folded away at place until the chevron opens it.
// It opens over 200ms, its height growing and its rows fading in, as the chevron turns to
// point up, and closes the same way, with the chevron again, or with Escape, which
// closes it rather than denying. Folded, it takes no clicks or keys.
interface OpeningCardProps {
  request: PermissionRequest;
  place: ListPlace;
  onAnswer: (decision: PermissionDecision) => void;
}

function OpeningCard({ request, place, onAnswer }: OpeningCardProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  // When the list last opened, as performance.now() gave it, for its guard against a
  // click meant for the chevron.
  const [opened, setOpened] = useState<number>();

  function toggle() {
    if (!open) setOpened(performance.now());
    setOpen(!open);
  }

  // Escape closes the list first, and the card doesn't deny with it.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    }
  }

  const list = (
    <div
      id={listId}
      inert={!open}
      className={[
        'grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
      ].join(' ')}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="pt-2">
          <ChoiceList request={request} opened={opened} onAnswer={onAnswer} />
        </div>
      </div>
    </div>
  );

  const buttons = (
    <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
      <DenyButton onDeny={() => onAnswer('deny')} />
      <div className="flex">
        <button type="button" data-allow="" onClick={() => onAnswer('allow')} className={CardButtons.ALLOW_SPLIT}>
          Allow once
        </button>
        <button
          type="button"
          data-allow=""
          aria-label="More ways to allow"
          aria-expanded={open}
          aria-controls={listId}
          onClick={toggle}
          className={CardButtons.ALLOW_CHEVRON}
        >
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <AskCard request={request} onDeny={() => onAnswer('deny')}>
      <div onKeyDown={handleKeyDown}>
        {place === 'above' ? list : buttons}
        {place === 'above' ? buttons : list}
      </div>
    </AskCard>
  );
}
