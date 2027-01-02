import { useState, type createRef, type KeyboardEvent } from 'react';
import { ChevronDown, ClockCircle, Infinity as InfinityIcon } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { PermissionRequest } from '@/lib/bridge';
import { ContentWidth } from './lib/contentWidth';

// What the buttons share: 28px tall, 10px in at the sides, 12px text, a fill
// (--button-color) with a 1px edge 13% darker and the filled buttons' bevel
// (shadow-control). Pointing at one darkens the fill and its edge, and pressing it
// darkens them more, without moving the button. A press shows at once, and every other
// change eases over 200ms. Keyboard focus shows a 2px grey outline 2px out. While an
// answer is on its way they fade to half and take no clicks.
const BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-button-edge bg-button bg-clip-padding text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:border-button-hover-edge hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-pressed:border-button-active-edge data-pressed:bg-button-active data-pressed:transition-[color,box-shadow,opacity] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

// Deny: the grey of a dialog's Cancel with black text.
const DENY = `${BUTTON} rounded-full px-2.5 [--button-color:var(--color-secondary)] text-on-light`;

// Allow: the accent blue, with white text. With a menu of more ways to allow, it's the
// left half of a split pill, and the chevron the right, a white line at 20% between them,
// which stays as it is while the rest of the chevron's edge gets darker.
const ALLOW = `${BUTTON} px-2.5 [--button-color:var(--color-accent-blue)] text-on-dark`;
const ALLOW_MENU = `${BUTTON} w-7 rounded-r-full border-l-split-line hover:border-l-split-line data-pressed:border-l-split-line [--button-color:var(--color-accent-blue)] text-on-dark`;

// The buttons that answer what Claude waits on you to allow or deny (request; see
// PermissionRequest in src/lib/bridge.ts), under the question that asks it: in the
// permission prompt, and under the diff of a change while it covers the prompt (see
// ChangeView). Deny, and Allow once, or what allowing it is, where once wouldn't be true
// (allowLabel), as for a permission that holds until you revoke it. Whichever you pick goes
// to onAnswer, and until your answer has gone (answering), they take no more.
//
// When the call can be allowed for the rest of the session, such as every edit to that
// file, or claude offers to allow more from now on, such as the command in this
// project, a chevron beside Allow once opens a menu with those, the session's first,
// each with an icon for how long it lasts: a clock for the session, an infinity sign for
// from now on. The menu opens at the chevron, as the user picked in a design review: its
// bottom edge 6px above the chevron and its right edge lined up with the split pill's,
// growing out of that corner, over the end of what's above them. It's as wide as its
// choices, but no wider than the text of the element that menuWithin gets, such as the
// prompt's, measured as it opens; each choice is on one line, truncated with an ellipsis if
// it's wider still.
//
// Enter doesn't press Allow once: the prompt takes the text box's place, often while you're
// typing in it, so a press meant for the box mustn't allow anything. A click or Space does.
// Where Escape denies too (escapeDenies), its key shows on Deny.
//
// Their look: small pills, 6px apart. Deny is the grey pill with its key, Esc, on a faint
// darker pill inside it, and Allow once is the blue one.
interface PermissionButtonsProps {
  request: PermissionRequest;
  answering: boolean;
  escapeDenies: boolean;
  menuWithin: ReturnType<typeof createRef<HTMLElement>>;
  onAnswer: (decision: string) => void;
}

export function PermissionButtons({ request, answering, escapeDenies, menuWithin, onAnswer }: PermissionButtonsProps) {
  // Whether there's more than Allow once, for the chevron's menu, and the widest it may be.
  const offers = Boolean(request.sessionAllowLabel || request.alwaysAllowLabel);
  const [menuMaxWidth, setMenuMaxWidth] = useState<number>();

  function handleDeny() {
    onAnswer('deny');
  }

  function handleAllow() {
    onAnswer('allow');
  }

  function handleAllowKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') event.preventDefault();
  }

  function handleMenuOpenChange(open: boolean) {
    if (open && menuWithin.current) setMenuMaxWidth(ContentWidth.of(menuWithin.current));
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button type="button" disabled={answering} onClick={handleDeny} className={DENY}>
        Deny
        {escapeDenies && <kbd className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted">Esc</kbd>}
      </button>
      <div className="flex">
        <button
          type="button"
          disabled={answering}
          onClick={handleAllow}
          onKeyDown={handleAllowKeyDown}
          className={`${ALLOW} ${offers ? 'rounded-l-full' : 'rounded-full'}`}
        >
          {request.allowLabel ?? 'Allow once'}
        </button>
        {offers && (
          <DropdownMenu.Root onOpenChange={handleMenuOpenChange}>
            <DropdownMenu.Trigger asChild>
              <button type="button" disabled={answering} aria-label="More ways to allow" className={ALLOW_MENU}>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              {/* Escape closes the menu, and only the menu, rather than denying too. It's
                  the app's menu panel with a card's hairline for an edge, as the user
                  found the menus' faint one hard to see over the chat, and it opens over
                  the prompt's white too (MenuStyles.PANEL_EDGED). Its width, set here, wins
                  over the panel's. */}
              <DropdownMenu.Content
                side="top"
                align="end"
                sideOffset={6}
                onEscapeKeyDown={(event) => event.stopPropagation()}
                style={{ width: 'max-content', maxWidth: menuMaxWidth }}
                className={`${MenuStyles.PANEL_EDGED} origin-(--radix-dropdown-menu-content-transform-origin)`}
              >
                {request.sessionAllowLabel && (
                  <DropdownMenu.Item onSelect={() => onAnswer('allow-session')} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                    <ClockCircle size={15} aria-hidden="true" />
                    <span className="min-w-0 truncate">{request.sessionAllowLabel}</span>
                  </DropdownMenu.Item>
                )}
                {request.alwaysAllowLabel && (
                  <DropdownMenu.Item onSelect={() => onAnswer('allow-always')} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                    <InfinityIcon size={15} aria-hidden="true" />
                    <span className="min-w-0 truncate">{request.alwaysAllowLabel}</span>
                  </DropdownMenu.Item>
                )}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </div>
    </div>
  );
}
