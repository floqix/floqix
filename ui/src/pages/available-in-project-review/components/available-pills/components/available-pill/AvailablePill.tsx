import { Popover } from 'radix-ui';
import { AvailableWords } from '../../../../lib/availableWords';
import type { DemoTask } from '../../../../lib/demoTask';
import type { AvailableItem } from '../../../../lib/interfaces/AvailableItem';
import { Attention } from '../../../Attention';
import { AvailableCard } from './components/AvailableCard';

// A skill, an MCP server or a plugin (item) by its name, whose card a click opens under it
// (AvailableCard). A server that needs a look says so after its name (Attention), and one
// that claude is still connecting to is grey until it's connected.
//
// Its look: a grey pill 24px tall and fully round, in 12px near-black, darker as you point at
// it and while its card is open. The card is the one a skill has in the description (see
// SkillCard), up to 340px wide.
interface AvailablePillProps {
  item: AvailableItem;
  task: DemoTask;
}

export function AvailablePill({ item, task }: AvailablePillProps) {
  const needsLook = item.state === 'failed' || item.state === 'needs-sign-in' ? item.state : undefined;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={`flex h-6 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-full bg-secondary px-2 text-small outline-none hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-agents-pill-hover ${item.state === 'connecting' ? 'text-passive' : 'text-foreground'}`}
        >
          <span className="min-w-0 truncate">{AvailableWords.name(item)}</span>
          {needsLook && <Attention state={needsLook} words={AvailableWords.status(item)} />}
          {item.state === 'connecting' && <span className="sr-only">Connecting…</span>}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          aria-label={AvailableWords.name(item)}
          className="z-50 w-max max-w-[min(340px,var(--radix-popover-content-available-width))] origin-(--radix-popover-content-transform-origin) rounded-lg border border-border-overlay bg-popover px-3 py-2.5 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <AvailableCard item={item} task={task} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
