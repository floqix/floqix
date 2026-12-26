import type { ReactNode } from 'react';
import { Popover } from 'radix-ui';

// A skill, an MCP server or a plugin that a task's project gives Claude, by its name (name),
// whose card a click opens under it: what it is (children), and under that what you can do
// with it (foot), if anything. Escape or a click elsewhere closes the card.
//
// Its look: a grey pill 24px tall and fully round, in 12px near-black, darker as you point at
// it and while its card is open. The card is as a skill's in the description (see SkillCard),
// up to 340px wide. Where the window leaves it too little room, what it says scrolls, and
// the foot stays in view.
interface CustomizationPillProps {
  name: string;
  foot?: ReactNode;
  children: ReactNode;
}

export function CustomizationPill({ name, foot, children }: CustomizationPillProps) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="flex h-6 max-w-full min-w-0 cursor-pointer items-center rounded-full bg-secondary px-2 text-small text-foreground hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-agents-pill-hover"
        >
          <span className="min-w-0 truncate">{name}</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        {/* The app's menu panel (MenuStyles.PANEL), with a card's padding and width. */}
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          aria-label={name}
          className="z-50 flex max-h-(--radix-popover-content-available-height) w-max max-w-[min(340px,var(--radix-popover-content-available-width))] origin-(--radix-popover-content-transform-origin) flex-col items-start gap-2 rounded-lg border border-border-overlay bg-popover px-3 py-2.5 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <div className="min-h-0 max-w-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">{children}</div>
          {foot}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
