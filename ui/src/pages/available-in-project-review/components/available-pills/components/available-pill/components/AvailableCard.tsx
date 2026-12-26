import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { AvailableWords } from '../../../../../lib/availableWords';
import type { DemoTask } from '../../../../../lib/demoTask';
import type { AvailableItem } from '../../../../../lib/interfaces/AvailableItem';

// What a skill, an MCP server or a plugin (item) of task's project is, on the card its pill
// opens: its name and what it is; what it's for, or, for a server, its tools and what it
// runs; and, for a server Claude can't use, why not, and what to do about it. A skill's ends
// in a button that names it in the description, or, once it's named there, shows where, and
// a server's that needs a look in Check again.
//
// Its look: as a skill's card in the description (see SkillCard), its name in 13px, what it
// is after it in 12px light grey, and the rest in 12px grey, with the tools and what a server
// runs in monospace.
interface AvailableCardProps {
  item: AvailableItem;
  task: DemoTask;
}

export function AvailableCard({ item, task }: AvailableCardProps) {
  const isServer = item.kind === 'server';
  const connecting = item.state === 'connecting';

  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-control break-words text-foreground">
          {AvailableWords.name(item)}
          <span className="text-small text-passive"> · {AvailableWords.kind(item)}</span>
        </p>
        {isServer ? (
          <p className="font-mono text-small-code break-all text-muted-foreground">{item.description}</p>
        ) : (
          <p className="text-small-relaxed text-muted-foreground">{item.description}</p>
        )}
      </div>
      {!item.state && item.tools && <p className="font-mono text-small-code break-words text-foreground">{item.tools.join(', ')}</p>}
      {connecting && <p className="text-small-relaxed text-muted-foreground">Claude Code is still connecting to it.</p>}
      {item.help && <p className="text-small-relaxed text-foreground">{item.help}</p>}
      {item.kind === 'skill' && (
        <button type="button" onClick={() => task.pickSkill(item.name)} className={DIALOG_BUTTONS_SMALL.secondary}>
          {task.names(item.name) ? 'Show in the description' : 'Add to the description'}
        </button>
      )}
      {item.help && (
        <button type="button" onClick={task.check} className={DIALOG_BUTTONS_SMALL.secondary}>
          Check again
        </button>
      )}
    </div>
  );
}
