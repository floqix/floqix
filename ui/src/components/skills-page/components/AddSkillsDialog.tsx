import { useEffect, useState } from 'react';
import { Spinner } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { FoundSkill, Skill, SkillSearch } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';

// n of something, such as "1 skill" or "4 skills".
function count(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

// Why a skill a search found starts unchecked, or can't be checked: it's in the list
// already (added), or another skill there, or one before it in the search, has its name.
type Holdback = 'in-list' | 'same-name' | 'same-name-above' | undefined;

const NOTES: Record<Exclude<Holdback, undefined>, string> = {
  'in-list': 'In your list',
  'same-name': 'Same name as one in your list',
  'same-name-above': 'Same name as one above',
};

// What holds each skill a search found back, in their order, given the skills in the list.
function holdbacks(found: FoundSkill[], added: Skill[]): Holdback[] {
  const listed = new Set(added.map((skill) => skill.path));
  const names = new Set(added.map((skill) => skill.name));
  const above = new Set<string>();
  return found.map((skill) => {
    if (listed.has(skill.path)) return 'in-list';
    const holdback = names.has(skill.name) ? 'same-name' : above.has(skill.name) ? 'same-name-above' : undefined;
    above.add(skill.name);
    return holdback;
  });
}

// The popup that adds skills from a folder, while open is set: first it searches the
// folder picked (folder) and says so, then lists every skill folder found in it, each
// with a checkbox, and Add, which hands the ones checked to onAdd. A skill already in
// the list (added) shows greyed out, saying so. One with the same name as a skill in the
// list, or as one above it, starts unchecked, saying so, so that many copies of one skill
// add one; the rest start checked. When the folder has none, or the search failed, it
// says so, with Choose another folder (onChooseAnother). When the search stopped before
// it had looked everywhere, as the folder held too many folders, it says that too.
// Cancel, the ✕, Escape or a click outside close it through onClose.
//
// Its look: its rows in one box with the hairline edge and 8px corners, each 12px in and
// 10px above and below, a checkbox, the name in 14px medium and a line in 12px grey
// under it, with Cancel and the near-black Add at the bottom right over a hairline.
// While it searches, a spinner and a line in grey. It's as wide as the app's widest
// popup, 560px.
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
  // The skills checked, by folder, once you've changed any; until then, the ones that
  // nothing holds back.
  const [picked, setPicked] = useState<Set<string> | undefined>(undefined);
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

  const found = search?.skills ?? [];
  const held = holdbacks(found, added);
  const checked = picked ?? new Set(found.filter((_, index) => held[index] === undefined).map((skill) => skill.path));
  const chosen = found.filter((skill, index) => checked.has(skill.path) && held[index] !== 'in-list');

  function handleOpenChange(next: boolean) {
    if (!next) onClose();
  }

  function handleCheck(path: string, on: boolean) {
    const next = new Set(checked);
    if (on) next.add(path);
    else next.delete(path);
    setPicked(next);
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
      : found.length > 0
        ? `Add skills from ${search.name}`
        : `No skills in ${search.name}`;
  const description =
    search && found.length > 0 ? `${count(found.length, 'skill folder')} in ${folder}, each a folder with a SKILL.md in it.` : undefined;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} title={title} description={description} wide>
      {failed || (search && found.length === 0) ? (
        <>
          <p className="px-5 pb-5 text-control text-muted-foreground">
            {failed ? `Something went wrong searching ${folder}.` : `No folder in ${folder} has a SKILL.md in it.`}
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
              {found.map((skill, index) => (
                <FoundRow
                  key={skill.path}
                  skill={skill}
                  holdback={held[index]}
                  checked={checked.has(skill.path) && held[index] !== 'in-list'}
                  onCheckedChange={(on) => handleCheck(skill.path, on)}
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

// A skill folder the search found: its checkbox, its name with where it is after it,
// what it's for under them, and at the right end what holds it back, if anything. Its
// folder within the one searched shows when you point at it.
interface FoundRowProps {
  skill: FoundSkill;
  holdback: Holdback;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function FoundRow({ skill, holdback, checked, onCheckedChange }: FoundRowProps) {
  const inList = holdback === 'in-list';

  function handleCheckedChange(next: boolean | 'indeterminate') {
    onCheckedChange(next === true);
  }

  return (
    <label
      title={skill.within}
      className={[
        'flex items-center gap-3 border-b border-border px-3 py-2.5 last:border-0',
        inList ? 'cursor-default opacity-60' : 'cursor-pointer',
      ].join(' ')}
    >
      <Checkbox
        checked={checked}
        disabled={inList}
        onCheckedChange={handleCheckedChange}
        aria-label={`Add ${skill.name}, from ${skill.place}`}
      />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="truncate text-label font-medium text-foreground">{skill.name}</span>
          <span className="shrink-0 text-small text-muted-foreground">{skill.place}</span>
        </span>
        {skill.description && <span className="block truncate text-small text-muted-foreground">{skill.description}</span>}
      </span>
      {holdback && <span className="shrink-0 text-small text-muted-foreground">{NOTES[holdback]}</span>}
    </label>
  );
}
