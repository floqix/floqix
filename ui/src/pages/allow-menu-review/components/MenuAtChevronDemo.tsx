import { useRef, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { CardButtons } from '../lib/cardButtons';
import { AllowMenuItems } from './AllowMenuItems';
import { AskCard } from './AskCard';
import { Demo } from './Demo';
import { DemoSwitch } from './DemoSwitch';
import { DenyButton } from './DenyButton';

// Where the chevron's menu opens: just above the chevron, or as today, above the card.
type MenuPlace = 'chevron' | 'card';

// Option A: today's card, with the chevron's menu opening where it was clicked. Its
// switch puts the menu back where it opens today, to compare.
export function MenuAtChevronDemo() {
  const [place, setPlace] = useState<MenuPlace>('chevron');

  return (
    <Demo
      hint="Open the chevron beside Allow once, then switch the menu to where it opens today and open it again."
      switches={
        <DemoSwitch
          label="Menu"
          options={[
            { value: 'chevron', label: 'At the chevron' },
            { value: 'card', label: 'Above the card (today)' },
          ]}
          value={place}
          onChange={setPlace}
        />
      }
      card={(request, onAnswer) => <ChevronMenuCard request={request} place={place} onAnswer={onAnswer} />}
    />
  );
}

// The card, with Deny and Allow once and its chevron at the bottom right. The menu opens
// at place. At the chevron, its bottom edge is 6px above the chevron and its right edge
// lined up with the split pill's, and it grows out of that corner; it's as wide as its
// rows, but no wider than the card's text. Above the card, it's where PermissionPrompt
// puts it: 6px above the card's top edge, as wide as the card and lined up with its edges,
// measured as it opens, and its rows have no icons, as today.
interface ChevronMenuCardProps {
  request: PermissionRequest;
  place: MenuPlace;
  onAnswer: (decision: PermissionDecision) => void;
}

function ChevronMenuCard({ request, place, onAnswer }: ChevronMenuCardProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  // From the chevron to the card around it, measured as the menu opens: how far the
  // chevron's top is under the card's, how far its right edge is in from the card's, and
  // the card's width.
  const [measure, setMeasure] = useState<{ lift: number; shift: number; width: number }>();
  const atCard = place === 'card';

  function handleOpenChange(open: boolean) {
    const trigger = triggerRef.current;
    const card = trigger?.closest('[data-ask-card]');
    if (!open || !trigger || !card) return;
    const button = trigger.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    setMeasure({ lift: button.top - box.top + 6, shift: box.right - button.right, width: box.width });
  }

  return (
    <AskCard request={request} onDeny={() => onAnswer('deny')}>
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        <DenyButton onDeny={() => onAnswer('deny')} />
        <div className="flex">
          <button type="button" data-allow="" onClick={() => onAnswer('allow')} className={CardButtons.ALLOW_SPLIT}>
            Allow once
          </button>
          <DropdownMenu.Root onOpenChange={handleOpenChange}>
            <DropdownMenu.Trigger asChild>
              <button ref={triggerRef} type="button" data-allow="" aria-label="More ways to allow" className={CardButtons.ALLOW_CHEVRON}>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              {/* Escape closes the menu, and only the menu, rather than denying too. Radix
                  moves a menu aligned at its end the other way, hence -shift. */}
              <DropdownMenu.Content
                side="top"
                align="end"
                sideOffset={atCard ? measure?.lift : 6}
                alignOffset={atCard && measure ? -measure.shift : 0}
                avoidCollisions={!atCard}
                onEscapeKeyDown={(event) => event.stopPropagation()}
                style={atCard ? { width: measure?.width } : { width: 'max-content', maxWidth: measure ? measure.width - 32 : undefined }}
                className={`${MenuStyles.PANEL_EDGED} origin-(--radix-dropdown-menu-content-transform-origin)`}
              >
                <AllowMenuItems request={request} icons={!atCard} onAnswer={onAnswer} />
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>
    </AskCard>
  );
}
