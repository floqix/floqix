import type { AriaAttributes, DOMAttributes, ReactNode, Ref } from 'react';
import { Tooltip } from 'radix-ui';

// The look, kept whole for Tailwind to find.
const QUIET =
  'relative isolate inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] data-[state=open]:text-foreground data-[state=open]:before:inset-0 data-[state=open]:before:bg-interactive-active data-[state=open]:before:opacity-100 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A quiet square button with an icon (children), such as the + beside the sidebar's
// Projects heading, or a project's + and ⋮. label names it for screen readers; tooltip,
// when given, says what it does when you point at it. It takes a ref and any other prop
// a button takes, so a menu can open from it: Radix's DropdownMenu.Trigger, with asChild,
// gives it its handlers and its menu's state (data-state), which keeps its fill at 7%
// and its icon dark while the menu is open.
//
// Its look is a quiet 24px icon button, the same as the + beside Sessions
// (NewSessionButton): the icon in grey, turning near-black over 200ms on hover or
// keyboard focus. A fill 4px inside the button shows at once and grows to its edge over
// 150ms, goes at once when the pointer leaves, and darkens from 4% to 7% while pressed.
// There is no focus ring. While disabled, it fades to half and takes no clicks, as a
// dialog's ✕ does, but its tooltip still shows, to say what it is and why it's disabled.
// With reduced motion the fill shows at full size without growing. The tooltip shows
// above it after 400ms, or at once with keyboard focus: white, 12px text, 8px corners,
// with a small pointed tip, as DeleteButton's.
// It takes a button's handlers, children and aria- props, but not a className or a style,
// as its look is its own.
interface IconButtonProps extends DOMAttributes<HTMLButtonElement>, AriaAttributes {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  tooltip?: ReactNode;
  disabled?: boolean;
  title?: string;
}

export function IconButton({ ref, label, tooltip, children, ...props }: IconButtonProps) {
  const button = (
    <button ref={ref} type="button" aria-label={label} {...props} className={QUIET}>
      {children}
    </button>
  );
  if (!tooltip) return button;

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        {/* A disabled button takes no pointer, so what it sits in does, for its tooltip. */}
        <Tooltip.Trigger asChild>{props.disabled ? <span className="inline-flex shrink-0">{button}</span> : button}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {tooltip}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
