import { ChevronDown } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { CardButtons } from '../lib/cardButtons';
import { AllowMenuItems } from './AllowMenuItems';
import { AskCard } from './AskCard';
import { Demo } from './Demo';
import { DenyButton } from './DenyButton';

// Option E: Deny and Allow once move up beside the question, so the chevron has room
// under it, and its menu drops down over what the card is about, as most menus do.
export function ButtonsUpTopDemo() {
  return (
    <Demo
      hint="The answers sit beside the question, so the chevron's menu drops down under it, over the diff."
      card={(request, onAnswer) => <TopButtonsCard request={request} onAnswer={onAnswer} />}
    />
  );
}

// The card, with its buttons at the right of the question. The menu's top edge is 6px
// under the chevron and its right edge lined up with the split pill's; it's as wide as
// its rows, and grows out of that corner.
interface TopButtonsCardProps {
  request: PermissionRequest;
  onAnswer: (decision: PermissionDecision) => void;
}

function TopButtonsCard({ request, onAnswer }: TopButtonsCardProps) {
  const buttons = (
    <div className="flex shrink-0 items-center gap-1.5">
      <DenyButton onDeny={() => onAnswer('deny')} />
      <div className="flex">
        <button type="button" data-allow="" onClick={() => onAnswer('allow')} className={CardButtons.ALLOW_SPLIT}>
          Allow once
        </button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" data-allow="" aria-label="More ways to allow" className={CardButtons.ALLOW_CHEVRON}>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            {/* Escape closes the menu, and only the menu, rather than denying too. */}
            <DropdownMenu.Content
              side="bottom"
              align="end"
              sideOffset={6}
              onEscapeKeyDown={(event) => event.stopPropagation()}
              style={{ width: 'max-content' }}
              className={`${MenuStyles.PANEL_EDGED} origin-(--radix-dropdown-menu-content-transform-origin)`}
            >
              <AllowMenuItems request={request} onAnswer={onAnswer} />
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  );

  return <AskCard request={request} beside={buttons} onDeny={() => onAnswer('deny')} />;
}
