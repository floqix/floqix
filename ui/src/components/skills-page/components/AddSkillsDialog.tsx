import { useEffect, useId, useState } from 'react';
import { Spinner } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { RadioItem } from '@/components/common/RadioItem';
import { PageButtons } from '@/components/skills-page/pageButtons';
import type { FoundSkill, Skill, SkillSearch } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';

// n of something, such as "1 skill" or "4 copies".
function count(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

// The folder that a skill a search found is in, within the folder searched, such as
// .claude\skills, or '' for the folder searched itself.
function folderOf(skill: FoundSkill) {
  const cut = Math.max(skill.relativePath.lastIndexOf('\\'), skill.relativePath.lastIndexOf('/'));
  return cut < 0 ? '' : skill.relativePath.slice(0, cut);
}

// What a search left out, as the end of the line under the popup's title, such as ",
// leaving out 19 skill folders made for other tools and 4 in tests", or ''.
function leftOut({ leftOutForOtherTools: otherTools, leftOutAsTests: tests }: SkillSearch) {
  if (otherTools > 0 && tests > 0) return `, leaving out ${count(otherTools, 'skill folder')} made for other tools and ${tests} in tests`;
  if (otherTools > 0) return `, leaving out ${count(otherTools, 'skill folder')} made for other tools`;
  if (tests > 0) return `, leaving out ${count(tests, 'skill folder')} in tests`;
  return '';
}

// Why a skill a search found starts unchecked, or can't be checked: a copy of it is in
// the list already (in-list), or another skill there has its name (same-name).
type Holdback = 'in-list' | 'same-name' | undefined;

const NOTES: Record<Exclude<Holdback, undefined>, string> = {
  'in-list': 'In your list',
  'same-name': 'Same name as one in your list',
};

// A skill a search found, as one row of the popup: its name; its copies, the folders
// whose SKILL.md gives that name, in the search's order, so the copies made for Claude
// Code first; and what holds it back, if anything.
type FoundGroup = { name: string; copies: FoundSkill[]; holdback: Holdback };

// The skills a search found (found), by name, each with its copies and what holds it
// back, given the skills in the list (added).
function groupsOf(found: FoundSkill[], added: Skill[]): FoundGroup[] {
  const listed = new Set(added.map((skill) => skill.path));
  const names = new Set(added.map((skill) => skill.name));
  const byName = new Map<string, FoundSkill[]>();
  for (const skill of found) byName.set(skill.name, [...(byName.get(skill.name) ?? []), skill]);
  return [...byName].map(([name, copies]) => ({
    name,
    copies,
    holdback: copies.some((copy) => listed.has(copy.path)) ? 'in-list' : names.has(name) ? 'same-name' : undefined,
  }));
}

// The popup that adds skills from a folder, while open is set: first it searches the
// folder picked (folder) and says so, then lists the skills found in it, one row for
// each, with a checkbox, and Add, which hands the ones checked to onAdd. The line under
// the title says how many skill folders the search left out, as made for other tools or
// in tests (see SkillFolders.searchForSkills). A skill found in several folders, each
// with a SKILL.md that gives its name, adds one of these copies: Claude Code's, in a
// .claude folder, or else the first, and its copies button lists them all, to pick
// another (see FoundRow). A skill already in the list (added) shows greyed out, saying
// so, and one with the same name as a skill in the list starts unchecked, saying so; the
// rest start checked. When the folder has none, or the search failed, it says so, with
// Choose another folder (onChooseAnother). When the search stopped before it had looked
// everywhere, as the folder held too many folders, it says that too. Cancel, the ✕,
// Escape or a click outside close it through onClose.
//
// Its look: its rows in one box with the hairline edge and 8px corners, which scrolls
// with a thin scroll bar when they don't all fit, each 12px in and 10px above and below,
// a checkbox, the name in 14px medium with the copy's folder after it in 12px grey, and a
// line in 12px grey under them, with Cancel and the near-black Add at the bottom right
// over a hairline. While it searches, a spinner and a line in grey. It's as wide as the
// app's widest popup, 560px.
interface AddSkillsDialogProps {
  open: boolean;
  folder: string;
  added: Skill[];
  onClose: () => void;
  onAdd: (skills: Skill[]) => void;
  onChooseAnother: () => void;
}

export function AddSkillsDialog({ open, folder, added, onClose, onAdd, onChooseAnother }: AddSkillsDialogProps) {
  const [search, setSearch] = useState<SkillSearch | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  // The skills checked, by name, once you've changed any; until then, the ones that
  // nothing holds back.
  const [picked, setPicked] = useState<Set<string> | undefined>(undefined);
  // The copy picked for each skill whose copy you've changed, by name, and the skill
  // whose copies are open.
  const [copies, setCopies] = useState<ReadonlyMap<string, string>>(() => new Map());
  const [openCopies, setOpenCopies] = useState<string | null>(null);
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  useEffect(() => {
    let current = true;
    window.skills
      .search(folder)
      .then((result) => {
        if (current) setSearch(result);
      })
      .catch((error: unknown) => {
        console.error("Couldn't search for skills:", error);
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [folder]);

  const groups = groupsOf(search?.skills ?? [], added);
  const listed = new Set(added.map((skill) => skill.path));
  const checked = picked ?? new Set(groups.filter((group) => group.holdback === undefined).map((group) => group.name));

  // The copy a skill adds: the one in the list, the one picked, or the first.
  function chosenCopy(group: FoundGroup) {
    return (
      group.copies.find((copy) => listed.has(copy.path)) ??
      group.copies.find((copy) => copy.path === copies.get(group.name)) ??
      group.copies[0]
    );
  }

  const chosen = groups.filter((group) => checked.has(group.name) && group.holdback !== 'in-list').map(chosenCopy);

  function handleOpenChange(next: boolean) {
    if (!next) onClose();
  }

  function handleCheck(name: string, on: boolean) {
    const next = new Set(checked);
    if (on) next.add(name);
    else next.delete(name);
    setPicked(next);
  }

  function handleCopiesOpen(name: string, on: boolean) {
    setOpenCopies(on ? name : null);
  }

  function handleChooseCopy(name: string, path: string) {
    setCopies(new Map(copies).set(name, path));
  }

  function handleAdd() {
    onAdd(chosen);
  }

  function handleChooseAnother() {
    onChooseAnother();
  }

  const title = failed
    ? "Couldn't search the folder"
    : !search
      ? 'Searching for skills'
      : groups.length > 0
        ? `Add skills from ${search.name}`
        : `No skills in ${search.name}`;
  const description = search && groups.length > 0 ? `${count(groups.length, 'skill')} in ${folder}${leftOut(search)}.` : undefined;
  const allLeftOut = search !== undefined && search.leftOutForOtherTools + search.leftOutAsTests > 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} title={title} description={description} wide>
      {failed || (search && groups.length === 0) ? (
        <>
          <p className="px-5 pb-5 text-control text-muted-foreground">
            {failed
              ? `Something went wrong searching ${folder}.`
              : allLeftOut
                ? `The skill folders in ${folder} are all made for other tools or in tests, which Add skills leaves out. To add one, choose its own folder.`
                : `No folder in ${folder} has a SKILL.md in it.`}
            {search?.stopped && ' The search stopped before it had looked everywhere, as the folder holds so many folders.'}
          </p>
          <div className="flex shrink-0 justify-end gap-2 border-t border-border p-4">
            <DialogClose asChild>
              <button type="button" className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </DialogClose>
            <button type="button" onClick={handleChooseAnother} className={DIALOG_BUTTONS.primary}>
              Choose another folder
            </button>
          </div>
        </>
      ) : !search ? (
        <p role="status" className="flex min-w-0 items-center gap-2 px-5 pb-6 text-control text-muted-foreground">
          <Spinner ref={spin} size={16} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 truncate">Looking for skill folders in {folder}…</span>
        </p>
      ) : (
        <>
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            {search.stopped && (
              <p className="text-control text-muted-foreground">
                The search stopped before it had looked everywhere, as the folder holds so many folders. To find the rest,
                choose a folder inside it.
              </p>
            )}
            {/* The box keeps its whole height, so that the list scrolls, rather than the
                box shrinking to fit the popup and cutting its rows off. */}
            <div className="shrink-0 overflow-hidden rounded-md border border-border">
              {groups.map((group) => (
                <FoundRow
                  key={group.name}
                  group={group}
                  chosen={chosenCopy(group)}
                  checked={checked.has(group.name) && group.holdback !== 'in-list'}
                  open={openCopies === group.name}
                  onCheckedChange={(on) => handleCheck(group.name, on)}
                  onOpenChange={(on) => handleCopiesOpen(group.name, on)}
                  onChoose={(path) => handleChooseCopy(group.name, path)}
                />
              ))}
            </div>
          </div>
          <div className="flex shrink-0 justify-end gap-2 border-t border-border p-4">
            <DialogClose asChild>
              <button type="button" className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </DialogClose>
            <button type="button" disabled={chosen.length === 0} onClick={handleAdd} className={DIALOG_BUTTONS.primary}>
              {chosen.length > 0 ? `Add ${count(chosen.length, 'skill')}` : 'Add skills'}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

// A skill the search found: its checkbox, its name with the folder of the copy it adds
// (chosen) after it, what that copy says it's for under them, and at the right end what
// holds it back, if anything. Pointing at it shows that copy's folder within the one
// searched. A skill with more than one copy has a copies button at the right end too,
// such as "4 copies", which opens them under it (open), each with a radio button, the one
// it adds picked and Claude Code's saying so; picking another (onChoose) adds that one
// instead.
//
// Its look: the name keeps its room, and the folder after it is cut short when the row
// is narrow. The copies are in 12px, each 4px above and below, with their radio buttons
// in line with the skill's name, and the copies button is the Skills page's quiet
// button, with the chevron of things that fold away before its count, turning down
// while they're open.
interface FoundRowProps {
  group: FoundGroup;
  chosen: FoundSkill;
  checked: boolean;
  open: boolean;
  onCheckedChange: (checked: boolean) => void;
  onOpenChange: (open: boolean) => void;
  onChoose: (path: string) => void;
}

function FoundRow({ group, chosen, checked, open, onCheckedChange, onOpenChange, onChoose }: FoundRowProps) {
  const inList = group.holdback === 'in-list';
  const many = group.copies.length > 1 && !inList;
  const where = folderOf(chosen);
  const copiesId = useId();

  function handleCheckedChange(next: boolean | 'indeterminate') {
    onCheckedChange(next === true);
  }

  function handleCopiesClick() {
    onOpenChange(!open);
  }

  function handleValueChange(path: string) {
    onChoose(path);
  }

  return (
    <div className="border-b border-border last:border-0">
      <div className={['flex items-center gap-3 px-3 py-2.5', inList ? 'opacity-60' : ''].join(' ')}>
        <label
          title={chosen.relativePath}
          className={['flex min-w-0 flex-1 items-center gap-3', inList ? 'cursor-default' : 'cursor-pointer'].join(' ')}
        >
          <Checkbox
            checked={checked}
            disabled={inList}
            onCheckedChange={handleCheckedChange}
            aria-label={where ? `Add ${group.name}, from ${where}` : `Add ${group.name}`}
          />
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-baseline gap-1.5">
              <span className="max-w-full shrink-0 truncate text-label font-medium text-foreground">{group.name}</span>
              {where && <span className="min-w-0 truncate text-small text-muted-foreground">{where}</span>}
            </span>
            {chosen.description && <span className="block truncate text-small text-muted-foreground">{chosen.description}</span>}
          </span>
        </label>
        {group.holdback && <span className="shrink-0 text-small text-muted-foreground">{NOTES[group.holdback]}</span>}
        {many && (
          <button type="button" aria-expanded={open} aria-controls={copiesId} onClick={handleCopiesClick} className={PageButtons.QUIET_SM}>
            <CollapseChevron open={open} animated />
            {count(group.copies.length, 'copy', 'copies')}
          </button>
        )}
      </div>
      {many && open && (
        <RadioGroup.Root
          id={copiesId}
          value={chosen.path}
          onValueChange={handleValueChange}
          aria-label={`Which copy of ${group.name} to add`}
          className="flex flex-col pr-3 pb-2 pl-10"
        >
          {group.copies.map((copy) => (
            <label key={copy.path} title={copy.path} className="flex cursor-pointer items-center gap-2.5 py-1">
              <RadioItem value={copy.path} />
              <span className="min-w-0 truncate text-small text-foreground">{copy.relativePath}</span>
              {copy.forClaude && <span className="shrink-0 text-small text-muted-foreground">Claude Code's</span>}
            </label>
          ))}
        </RadioGroup.Root>
      )}
    </div>
  );
}
