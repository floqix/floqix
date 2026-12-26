import { useEffect, useRef } from 'react';
import type { SlashMatch } from '@/lib/interfaces/SlashMatch';

// What each kind of command says at the end of its row: what it is, as claude says no
// more of where it comes from.
const KINDS = { builtin: 'Built-in', skill: 'Skill', plugin: 'Plugin', mcp: 'MCP' };

// A command's row (match) in the text box's slash menu (SlashMenu) and in a task's skill
// menu (SkillMenu), drawn as the + menu's skill rows are, 32px tall: /name, then what it takes after its name in grey, then its description, or the
// alias that matched and the description, truncated to the row, and at its end what it
// is. The picked row is filled, and scrolled into view as the arrows pick it. A press
// keeps the focus in the text box (see TextBox's handleMouseDown) or the description.
interface SlashCommandRowProps {
  id: string;
  match: SlashMatch;
  picked: boolean;
  onPoint: () => void;
  onPick: () => void;
}

export function SlashCommandRow({ id, match, picked, onPoint, onPick }: SlashCommandRowProps) {
  const rowRef = useRef<HTMLLIElement>(null);
  const { command, alias } = match;

  useEffect(() => {
    if (picked) rowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [picked]);

  return (
    <li
      ref={rowRef}
      id={id}
      role="option"
      aria-selected={picked}
      onPointerMove={onPoint}
      onClick={onPick}
      className={`flex h-8 min-w-0 shrink-0 items-center gap-2 rounded-md px-2 text-control select-none ${picked ? 'bg-interactive-hover' : ''}`}
    >
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="max-w-3/5 shrink-0 truncate text-foreground">
          /{command.name}
          {command.argumentHint && <span className="text-passive"> {command.argumentHint}</span>}
        </span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">{alias ? `Also /${alias}. ${command.description}` : command.description}</span>
      </span>
      <span className="shrink-0 text-small text-passive">{KINDS[command.kind]}</span>
    </li>
  );
}
