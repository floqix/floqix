import type { KeyboardEvent } from 'react';
import { ChevronDown, ClockCircle } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';

// The app's own buttons under a permission prompt (see PermissionPrompt).
const BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-button-edge bg-button bg-clip-padding text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active motion-reduce:transition-none';
const DENY = `${BUTTON} rounded-full px-2.5 [--button-color:var(--color-secondary)] text-on-light`;
const ALLOW = `${BUTTON} rounded-l-full px-2.5 [--button-color:var(--color-accent-blue)] text-on-dark`;
const ALLOW_MENU = `${BUTTON} w-7 rounded-r-full border-l-split-line [--button-color:var(--color-accent-blue)] text-on-dark`;

// Deny, Allow once and its menu, which no option changes: they look and work as they do in the
// app. Enter never allows, and Escape in the menu closes only the menu. escapeDenies says
// whether Escape denies here, and so whether Deny shows its key.
interface PromptButtonsProps {
  path: string;
  escapeDenies?: boolean;
  onAnswer: (answer: Answer) => void;
}

export function PromptButtons({ path, escapeDenies = true, onAnswer }: PromptButtonsProps) {
  function handleDeny() {
    onAnswer('deny');
  }

  function handleAllow() {
    onAnswer('allow');
  }

  function handleAllowKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') event.preventDefault();
  }

  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={handleDeny} className={DENY}>
        Deny
        {escapeDenies && <kbd className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted">Esc</kbd>}
      </button>
      <div className="flex">
        <button type="button" onClick={handleAllow} onKeyDown={handleAllowKeyDown} className={ALLOW}>
          Allow once
        </button>
        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger asChild>
            <button type="button" onKeyDown={handleAllowKeyDown} aria-label="More ways to allow" className={ALLOW_MENU}>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              side="top"
              align="end"
              sideOffset={6}
              onEscapeKeyDown={(event) => event.stopPropagation()}
              style={{ width: 'max-content', maxWidth: 340 }}
              className={`${MenuStyles.PANEL_EDGED} origin-(--radix-dropdown-menu-content-transform-origin)`}
            >
              <DropdownMenu.Item onSelect={handleAllow} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                <ClockCircle size={15} aria-hidden="true" />
                <span className="min-w-0 truncate">Allow edits to {path} this session</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  );
}
