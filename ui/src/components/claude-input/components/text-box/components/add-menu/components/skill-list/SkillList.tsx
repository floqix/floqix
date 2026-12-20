import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { BookOpen, Check, ChevronLeft, CornerDownLeft, Search } from '@mynaui/icons-react';
import type { SessionSkill } from '@/lib/bridge';
import { SearchSkills } from './lib/searchSkills';

// How many skills used lately the list shows.
const RECENT = 5;

// n skills, as "1 skill" or "120 skills".
function skillCount(n: number) {
  return `${n} skill${n === 1 ? '' : 's'}`;
}

// What the list shows: a group's heading, or a skill (key tells the same skill apart in
// two groups, such as Recently used and All skills).
type Entry = { kind: 'heading'; key: string; label: string } | { kind: 'skill'; key: string; skill: SessionSkill };

// The rows for what's typed (query). While you type, every skill that matches, best first
// (see SearchSkills.search). With nothing typed: the skills the session had when the list
// opened (installedAtOpen), so a click doesn't move rows about under the pointer; then
// the ones installed lately in any session (recentAtOpen), five at most; then every
// skill A to Z; and last the ones Claude has in the session anyway, your personal skills
// and the project's own.
function entriesFor(library: SessionSkill[], query: string, installedAtOpen: string[], recentAtOpen: string[]): Entry[] {
  if (query.trim()) return SearchSkills.search(library, query).map((skill) => ({ kind: 'skill', key: `found:${skill.path}`, skill }));
  const installable = library.filter((skill) => !skill.always);
  const entries: Entry[] = [];
  function group(label: string, skills: SessionSkill[]) {
    if (skills.length === 0) return;
    entries.push({ kind: 'heading', key: `heading:${label}`, label });
    for (const skill of skills) entries.push({ kind: 'skill', key: `${label}:${skill.path}`, skill });
  }
  const pick = (paths: string[]) => paths.flatMap((path) => installable.filter((skill) => skill.path === path));
  group('In this session', pick(installedAtOpen));
  group('Recently used', pick(recentAtOpen.filter((path) => !installedAtOpen.includes(path))).slice(0, RECENT));
  group('All skills', SearchSkills.sortedByName(installable));
  group('Always on', SearchSkills.sortedByName(library.filter((skill) => skill.always)));
  return entries;
}

// The add menu's list of the skills on the Skills page (library, undefined until it's
// read, or failed), which installs one in the chat's session with a click: a search
// field over it, with the focus, and Back to the menu's first rows (onBack); under it,
// how many skills there are and Manage skills (onManage), which opens the Skills page.
// Typing narrows the list; Up and Down move along it; Enter or a click installs the skill
// or uninstalls it (onToggle), and the list stays open, so you can pick several; Escape
// clears the search, then goes back. A skill installed shows a check (installed, the
// session's skills by folder). One Claude has anyway, a personal skill or one of the
// project's own (see SessionSkill), says Always on and can't be picked. recent is the
// skills installed lately in any session, by folder, the latest first.
//
// Its look: a 28px search field with the field's fill, and rows of 32px, the name in
// near-black with what it's for after it in grey on the same line, and on the row under
// the keyboard or pointer, with the add menu's 4% fill, what Enter or a click does, after
// the return key's icon. The list is 300px tall at most and scrolls. The groups are
// headed as the add menu heads its rows, in 10px widely spaced faint grey.
interface SkillListProps {
  library: SessionSkill[] | undefined;
  failed: boolean;
  installed: string[];
  recent: string[];
  onToggle: (skill: SessionSkill) => void;
  onBack: () => void;
  onManage: () => void;
}

export function SkillList({ library, failed, installed, recent, onToggle, onBack, onManage }: SkillListProps) {
  const [query, setQuery] = useState('');
  const [installedAtOpen] = useState(installed);
  const [recentAtOpen] = useState(recent);
  const [activeKey, setActiveKey] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const entries = entriesFor(library ?? [], query, installedAtOpen, recentAtOpen);
  const pickable = entries.filter((entry) => entry.kind === 'skill' && !entry.skill.always);
  const active = pickable.find((entry) => entry.key === activeKey) ?? pickable[0];
  const optionId = (key: string) => `${listId}-${entries.findIndex((entry) => entry.key === key)}`;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function move(delta: number) {
    if (pickable.length === 0) return;
    const at = active ? pickable.indexOf(active) : -1;
    const next = pickable[(at + delta + pickable.length) % pickable.length];
    setActiveKey(next.key);
    document.getElementById(optionId(next.key))?.scrollIntoView({ block: 'nearest' });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // The menu would take letters for its own type-to-find, and arrows for its rows.
    event.stopPropagation();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (active?.kind === 'skill') onToggle(active.skill);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (query) setQuery('');
      else onBack();
    }
  }

  function handleQueryChange(next: string) {
    setQuery(next);
    setActiveKey(undefined);
  }

  function handlePick(entry: Entry) {
    if (entry.kind !== 'skill') return;
    setActiveKey(entry.key);
    onToggle(entry.skill);
    inputRef.current?.focus();
  }

  if (library?.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
        <BookOpen size={20} aria-hidden="true" className="text-passive" />
        <p className="max-w-[40ch] text-control text-muted-foreground">
          No skills yet. Add some on the Skills page, and they'll be here to install.
        </p>
        <button
          type="button"
          onClick={onManage}
          className="h-7 cursor-pointer rounded-md bg-secondary px-2.5 text-small text-secondary-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Open Skills
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex items-center gap-1 px-1 pt-0.5 pb-1.5">
        <button
          type="button"
          aria-label="Back"
          title="Back (Esc)"
          onClick={onBack}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>
        <label className="relative block min-w-0 flex-1">
          <Search size={14} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-passive" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={active ? optionId(active.key) : undefined}
            aria-label="Search skills"
            placeholder={library ? `Search ${skillCount(library.length)}` : 'Search skills'}
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleKeyDown}
            className="h-7 w-full rounded-md border border-transparent bg-field pr-2 pl-8 text-control text-foreground outline-none placeholder:text-muted-foreground focus:border-border [&::-webkit-search-cancel-button]:appearance-none"
          />
        </label>
      </div>
      {!library ? (
        <p role="status" className="px-2 py-6 text-center text-control text-muted-foreground">
          {failed ? "Couldn't read your skills." : 'Reading your skills…'}
        </p>
      ) : entries.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Skills"
          aria-multiselectable="true"
          className="flex max-h-[300px] scroll-py-2 flex-col overflow-y-auto overscroll-contain [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
        >
          {entries.map((entry) =>
            entry.kind === 'heading' ? (
              <li key={entry.key} role="presentation" className="shrink-0 px-2 pt-2 pb-1 text-micro-wide text-passive first:pt-1">
                {entry.label}
              </li>
            ) : (
              <SkillOption
                key={entry.key}
                id={optionId(entry.key)}
                skill={entry.skill}
                installed={installed.includes(entry.skill.path)}
                active={entry.key === active?.key}
                onPick={() => handlePick(entry)}
                onPoint={() => {
                  if (!entry.skill.always) setActiveKey(entry.key);
                }}
              />
            ),
          )}
        </ul>
      ) : (
        <p className="px-2 py-6 text-center text-control text-muted-foreground">No skills match “{query.trim()}”.</p>
      )}
      <div className="mt-1 flex items-center gap-2 border-t border-border px-2 pt-1.5 pb-0.5">
        <span className="min-w-0 flex-1 truncate text-small text-passive">
          {library ? `${skillCount(library.length)} on the Skills page · Click to install or uninstall` : ''}
        </span>
        <button
          type="button"
          onClick={onManage}
          className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
        >
          Manage skills
        </button>
      </div>
    </div>
  );
}

// A skill in the list: its name, and what it's for after it, cut short to fit. At its
// right end, a check once it's installed, or Always on, for one Claude has anyway, which
// can't be picked; on the active row, what Enter or a click does, Install or Uninstall,
// in its place. A click (onPick) picks it; pointing at it (onPoint) makes it the active
// row.
interface SkillOptionProps {
  id: string;
  skill: SessionSkill;
  installed: boolean;
  active: boolean;
  onPick: () => void;
  onPoint: () => void;
}

function SkillOption({ id, skill, installed, active, onPick, onPoint }: SkillOptionProps) {
  const always = Boolean(skill.always);
  let end: ReactNode;
  if (always) end = <span className="shrink-0 text-small text-passive">Always on</span>;
  else if (active)
    end = (
      <span className="flex shrink-0 items-center gap-1 text-small text-muted-foreground">
        <CornerDownLeft size={12} aria-hidden="true" />
        {installed ? 'Uninstall' : 'Install'}
      </span>
    );
  else if (installed) end = <Check size={14} aria-label="Installed" className="shrink-0 text-foreground" />;

  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      aria-checked={always ? undefined : installed}
      aria-disabled={always || undefined}
      onClick={always ? undefined : onPick}
      onPointerMove={onPoint}
      className={`flex h-8 min-w-0 shrink-0 cursor-default items-center gap-2 rounded-md px-2 text-control select-none ${active ? 'bg-interactive-hover' : ''}`}
    >
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="max-w-3/5 shrink-0 truncate text-foreground">{skill.name}</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">{skill.description}</span>
      </span>
      {end}
    </li>
  );
}
