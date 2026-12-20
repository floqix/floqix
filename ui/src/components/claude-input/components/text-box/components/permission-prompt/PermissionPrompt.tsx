import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, ClockCircle, Infinity as InfinityIcon } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { Diff } from '@/components/claude-input/components/Diff';
import { StopKeys } from '@/components/claude-input/stopKeys';
import { MenuStyles } from '@/components/common/menuStyles';
import type { PermissionDecision, PermissionMode, PermissionRequest, SendResult } from '@/lib/bridge';

// What the buttons share: 28px tall, 10px in at the sides, 12px text, a fill
// (--button-color) with a 1px edge 13% darker and the filled buttons' bevel
// (shadow-control). Hover darkens the fill 7% and pressing 14%, without moving the
// button; changes ease over 200ms. Keyboard focus shows a 2px grey outline 2px out.
// While an answer is on its way they fade to half and take no clicks.
const BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-button-edge bg-button bg-clip-padding text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

// Deny: the grey of a popup's Cancel with black text.
const DENY = `${BUTTON} rounded-full px-2.5 [--button-color:var(--color-secondary)] text-on-light`;

// Allow: the accent blue, with white text. With a menu of more ways to allow, it's the
// left half of a split pill, and the chevron the right, a white line at 20% between them.
const ALLOW = `${BUTTON} px-2.5 [--button-color:var(--color-accent-blue)] text-on-dark`;
const ALLOW_MENU = `${BUTTON} w-7 rounded-r-full border-l-split-line [--button-color:var(--color-accent-blue)] text-on-dark`;

interface PermissionPromptProps {
  runId: string;
  request: PermissionRequest;
  more: number;
  onModeChange?: (mode: PermissionMode) => void;
}

// What Claude waits on you to allow or deny before it goes on (request; see
// PermissionRequest in src/lib/bridge.ts), in the run with the ID runId, shown in the
// text box's place.
// more says how many more wait behind it, each shown once this one is answered.
//
// It asks the question, with why claude asks under it when claude says, such as an ask
// rule in the project's settings. Then what it's about: the change to a file, as the
// conversation draws one (Diff), or else the command, path or input, in a small grey
// well that scrolls past eight lines. Under them, at the right, Deny and Allow once.
// When the call can be allowed for the rest of the session, such as every edit to that
// file, or claude offers to allow more from now on, such as the command in this
// project, a chevron beside Allow once opens a menu with those, the session's first,
// each with an icon for how long it lasts: a clock for the session, an infinity sign for
// from now on. The menu opens at the chevron, as the user picked in a design review: its
// bottom edge 6px above the chevron and its right edge lined up with the split pill's,
// growing out of that corner, over the end of what the card is about. It's as wide as
// its choices, but no wider than the card's text, measured as it opens; each choice is
// on one line, cut short with an ellipsis if it's wider still.
//
// Deny tells claude no, which stops Claude there, as No does in Claude Code; Escape or
// Ctrl+C anywhere on the card does the same (see StopKeys.isStopKey), and Escape's key
// shows on the button. Allow once, or a row of the menu, lets the call go ahead.
// Whichever you pick goes to claude through window.claude.answerPermission, and the card
// goes once claude has it (see ClaudeInput.main.ts). If it can't go, such as when claude
// has stopped waiting, the reason shows in red over the buttons. When allowing it for the
// session switches Claude to another permission mode, such as Accept Edits for every
// edit, that mode goes to onModeChange, for the chat's later messages to go in it too.
//
// Its look: the box is the text box's own white box, with the card's text 16px in from
// its sides and 14px from its top and bottom; the question in near-black 14px text; the
// well's text in grey 12px mono; and the buttons small pills, 6px apart, 8px under
// what's above them. Deny is the grey pill with its key, Esc, on a faint darker pill
// inside it, and Allow once is the blue one. The card takes the focus as it comes,
// unless something else has it, so Escape and Ctrl+C reach it. Enter doesn't allow: the
// card takes the text box's place, often while you're typing in it, so a press meant for
// the box mustn't allow anything. A click or Space on Allow does.
export function PermissionPrompt({ runId, request, more, onModeChange }: PermissionPromptProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  // Whether an answer is on its way, and why the last one couldn't go.
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  // Whether there's more than Allow once, for the chevron's menu.
  const offers = Boolean(request.sessionAllowLabel || request.alwaysAllowLabel);
  // The widest the chevron's menu may be: the width of the card's text.
  const [menuMaxWidth, setMenuMaxWidth] = useState<number>();

  // The card takes the focus only when nothing has it, or when what had it went with the
  // text box the card stands in for, so a key pressed elsewhere still goes there.
  useEffect(() => {
    const active = document.activeElement;
    if (!active || active === document.body || !active.checkVisibility()) cardRef.current?.focus();
  }, []);

  async function answer(decision: PermissionDecision) {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    let result: SendResult;
    try {
      result = await window.claude.answerPermission({ runId, requestId: request.id, decision });
    } catch (caught) {
      result = { error: caught instanceof Error ? caught.message : String(caught) };
    }
    // Once claude has the answer, the card goes, so it stays busy until then.
    if (result.error) {
      setError(result.error);
      setBusy(false);
    } else if (decision === 'allow-session' && request.sessionMode) {
      onModeChange?.(request.sessionMode);
    }
  }

  function handleMenuOpenChange(open: boolean) {
    const card = cardRef.current;
    if (!open || !card) return;
    const style = getComputedStyle(card);
    setMenuMaxWidth(card.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
  }

  // Escape or Ctrl+C denies, and is the card's alone, so the chat doesn't also stop Claude
  // with it. Enter on a focused Allow would press it, so it's left out (see above).
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented) return;
    if (StopKeys.isStopKey(event)) {
      event.preventDefault();
      answer('deny');
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' && event.target instanceof Element && event.target.closest('[data-allow]')) {
      event.preventDefault();
    }
  }

  return (
    <div
      ref={cardRef}
      role="group"
      aria-label="Permission request"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="rounded-2xl border bg-card px-4 py-3.5 outline-none"
    >
      <p className="text-label break-words text-foreground">{request.question}</p>
      {request.reason && <p className="mt-0.5 text-small-relaxed break-words text-chat-muted">{request.reason}</p>}
      {request.patch !== undefined ? (
        <div className="mt-2">
          <Diff patch={request.patch} cut={request.patchCut} compact />
        </div>
      ) : (
        request.subject && (
          <pre className="mt-2 max-h-32 overflow-auto rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code break-words whitespace-pre-wrap text-chat-muted [scrollbar-width:none]">
            {request.subject}
          </pre>
        )
      )}
      {error && (
        <p role="alert" className="mt-2 text-small text-destructive">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        {more > 0 && <span className="mr-auto text-caption tabular-nums text-chat-muted">{more} more waiting</span>}
        <button type="button" disabled={busy} onClick={() => answer('deny')} className={DENY}>
          Deny
          <kbd className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted">Esc</kbd>
        </button>
        <div className="flex">
          <button
            type="button"
            data-allow=""
            disabled={busy}
            onClick={() => answer('allow')}
            className={`${ALLOW} ${offers ? 'rounded-l-full' : 'rounded-full'}`}
          >
            Allow once
          </button>
          {offers && (
            <DropdownMenu.Root onOpenChange={handleMenuOpenChange}>
              <DropdownMenu.Trigger asChild>
                <button type="button" data-allow="" disabled={busy} aria-label="More ways to allow" className={ALLOW_MENU}>
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                {/* Escape closes the menu, and only the menu, rather than denying too. It's
                    the app's menu panel with a card's hairline for an edge, as the user
                    found the menus' faint one hard to see over the chat, and it opens over
                    the card's white too (MenuStyles.PANEL_EDGED). Its width, set here, wins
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
                    <DropdownMenu.Item onSelect={() => answer('allow-session')} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                      <ClockCircle size={15} aria-hidden="true" />
                      <span className="min-w-0 truncate">{request.sessionAllowLabel}</span>
                    </DropdownMenu.Item>
                  )}
                  {request.alwaysAllowLabel && (
                    <DropdownMenu.Item onSelect={() => answer('allow-always')} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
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
    </div>
  );
}
