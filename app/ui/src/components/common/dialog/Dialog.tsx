import type { createRef, ReactNode } from 'react';
import { ArrowLeft, X } from '@mynaui/icons-react';
import { Dialog as RadixDialog } from 'radix-ui';
import { PreviousFocus } from '@/components/common/lib/previousFocus';

// What the buttons share, whatever their size: 8px corners, a fill (--button-color) with
// a 1px edge 13% darker, a faint light line along the top inside and a dark one along the
// bottom (shadow-control). Hover darkens the fill 7% and pressing 14%, without moving the
// button; changes ease over 200ms. Keyboard focus shows a 2px grey outline 2px out. While
// disabled, it fades to half and takes no clicks. The darker shades are the palette's
// filled-button colours (button-edge, button-hover and button-active, in
// src/styles/colors.css), which the browser mixes from the variable: mixed when the CSS
// is built, the red would keep all of its colour.
const BUTTON =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-button-edge bg-button bg-clip-padding font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

// The buttons in each colour, at a size, each with the text colour that suits its fill:
// secondary, light grey with black text, for Cancel and the like; destructive, the
// danger red with white text, for a button that removes something; and primary,
// near-black with near-white text, for the button that does what the dialog is for.
function buttonsSized(size: string) {
  return {
    secondary: `${BUTTON} ${size} [--button-color:var(--color-secondary)] text-on-light`,
    destructive: `${BUTTON} ${size} [--button-color:var(--color-destructive)] text-on-dark`,
    primary: `${BUTTON} ${size} [--button-color:var(--color-primary)] text-primary-foreground`,
  };
}

// The buttons of a dialog: 32px tall, 12px in at the sides, with 14px text.
export const DIALOG_BUTTONS = buttonsSized('h-8 px-3 text-label');

// The same buttons at a smaller size, for a page rather than a dialog: 28px tall, 10px in
// at the sides, with 12px text, such as the Skills page's Add skills and the Performance
// page's Clear. Use these as they are: a class added to change one of their sizes would
// sit beside the class it means to replace, not replace it.
export const DIALOG_BUTTONS_SMALL = buttonsSized('h-7 px-2.5 text-small');

// A button inside a dialog that closes it, given asChild and the button as its child.
export const DialogClose = RadixDialog.Close;

// The quiet 32px button of the ✕ and the back arrow: grey, with a soft grey square that
// grows in behind it while pointed at or focused, and darkens while pressed. While
// disabled, it fades to half and takes no clicks.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// How wide the panel is, and how tall it may get before its body scrolls, each less in a small
// window: 420px by 680px, 560px by 680px for a wide one, and for one that fits its content, as
// wide as its body needs, from 560px to 12px short of the window's edges, and as tall, up to 16px
// short of them.
const NARROW = 'max-h-[min(680px,calc(100svh-32px))] w-[min(420px,calc(100vw-24px))]';
const WIDE = 'max-h-[min(680px,calc(100svh-32px))] w-[min(560px,calc(100vw-24px))]';
const FITS_CONTENT = 'max-h-[calc(100svh-32px)] w-max max-w-[calc(100vw-24px)] min-w-[min(560px,calc(100vw-24px))]';

// A dialog over the window while open is set, titled title, with description in grey
// under the title when there is one, and then its body (children), such as fields and
// its buttons. The ✕, Escape or a click outside close it through onOpenChange(false).
//
// Its look: a white panel in the middle of the window, 420px wide, or with wide 560px
// (less in a narrow window), or with fitsContent, such as for an image, as large as its body
// needs, up to nearly the whole window, with a faint edge and a soft shadow, and corners of
// 10px, or 24px in a window narrower than 640px. The title is 14px semibold near-black, with
// a 13px grey line under it, 20px in from the panel's edges, and a word too long for its line
// in either, such as a path, breaks onto the next. The ✕ in its top right corner is a quiet
// 32px button, out of the Tab order, whose name says Escape closes it too.
// Behind it the window dims to 45% near-black, blurred by 1px. Opening, the window dims
// over 80ms while the panel fades in and grows from 95% over 120ms; closing, they go over
// 60ms and 70ms. Under reduced motion the panel doesn't animate.
//
// With back, it's a dialog over another that goes back to it, such as a subagent's card
// over the chat's map of its subagents (see AgentMap): an arrow before the title goes back
// through onOpenChange(false), as Escape and a click outside do. As the user asked, every
// dialog keeps its ✕ all the same, which there closes both it and the dialog under it,
// through onCloseBoth. With closeDisabled, such as while what it asked for is under way,
// the ✕ and the arrow are disabled.
//
// focusOnOpen is the element to focus when it opens, such as the button it's for; by
// default its first field or button. With none, or when the button that had focus goes,
// the panel itself takes focus, without an outline. When it closes, focus goes back to
// what had keyboard focus when it opened, or else to returnFocusTo, and when that's gone
// too, to the text box of the chat on screen. With focusOnClose, it goes there first, while
// it's there, as to the sidebar's row of a host the dialog added. It stays where what was
// done in the dialog has put it by then, as on the page of a project it created.
interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  wide?: boolean;
  fitsContent?: boolean;
  back?: boolean;
  onCloseBoth?: () => void;
  closeDisabled?: boolean;
  focusOnOpen?: ReturnType<typeof createRef<HTMLElement>>;
  returnFocusTo?: ReturnType<typeof createRef<HTMLElement>>;
  focusOnClose?: ReturnType<typeof createRef<HTMLElement>>;
  children?: ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  wide = false,
  fitsContent = false,
  back = false,
  onCloseBoth,
  closeDisabled = false,
  focusOnOpen,
  returnFocusTo,
  focusOnClose,
  children,
}: DialogProps) {
  const focus = PreviousFocus.useDialogFocus(open);

  function handleOpenAutoFocus(event: Event) {
    if (!focusOnOpen?.current) return;
    event.preventDefault();
    focusOnOpen.current.focus();
  }

  // The ✕ of a dialog over another closes both (see back above).
  function handleCloseBoth() {
    if (onCloseBoth) onCloseBoth();
    else onOpenChange(false);
  }

  // Radix calls it a moment after the dialog has gone, so something has the focus by then only
  // when what was done in the dialog put it there.
  function handleCloseAutoFocus(event: Event) {
    event.preventDefault();
    if (document.activeElement !== document.body) return;
    focus.giveBack(focusOnClose?.current ?? undefined, returnFocusTo?.current ?? undefined);
  }

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        {/* Over the title bar too, where it takes clicks rather than dragging the
            window (see WindowTitlebar). */}
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-scrim backdrop-blur-[1px] [-webkit-app-region:no-drag] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-80 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-60 data-[state=closed]:ease-[ease-in]" />
        <RadixDialog.Content
          onOpenAutoFocus={handleOpenAutoFocus}
          onCloseAutoFocus={handleCloseAutoFocus}
          {...(!description && { 'aria-describedby': undefined })}
          className={`fixed top-1/2 left-1/2 z-50 flex -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[24px] border border-border-overlay bg-popover text-foreground shadow-popover outline-none sm:rounded-[10px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-120 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-70 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:animate-none ${fitsContent ? FITS_CONTENT : wide ? WIDE : NARROW}`}
        >
          {back ? (
            <button
              type="button"
              tabIndex={-1}
              disabled={closeDisabled}
              onClick={handleCloseBoth}
              aria-label="Close dialog"
              title="Close"
              className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}
            >
              <X size={16} aria-hidden="true" />
            </button>
          ) : (
            <RadixDialog.Close asChild>
              <button type="button" tabIndex={-1} disabled={closeDisabled} aria-label="Close dialog" title="Close (Esc)" className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}>
                <X size={16} aria-hidden="true" />
              </button>
            </RadixDialog.Close>
          )}
          {/* Only the body says how wide a panel that fits its content is, not a long title. */}
          <div className={`flex shrink-0 flex-col gap-1 p-5 pr-12 wrap-anywhere ${fitsContent ? 'contain-inline-size' : ''}`}>
            {back ? (
              // The arrow sits 8px before the title, its own left edge in line with the
              // line under it.
              <div className="flex min-w-0 items-center">
                <RadixDialog.Close asChild>
                  <button type="button" tabIndex={-1} disabled={closeDisabled} aria-label="Back" title="Back (Esc)" className={`relative -my-1.5 -ml-2 ${QUIET_BUTTON}`}>
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                </RadixDialog.Close>
                <RadixDialog.Title className="min-w-0 text-body font-semibold text-foreground">{title}</RadixDialog.Title>
              </div>
            ) : (
              <RadixDialog.Title className="text-body font-semibold text-foreground">{title}</RadixDialog.Title>
            )}
            {description && (
              <RadixDialog.Description className="text-control text-muted-foreground">{description}</RadixDialog.Description>
            )}
          </div>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
