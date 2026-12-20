import { useEffect, useState } from 'react';
import { BookOpen } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { Skill } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { IdSource } from '@/lib/idSource';
import { AddSkillsDialog } from './components/AddSkillsDialog';
import { SkillDetails } from './components/SkillDetails';
import { SkillRow } from './components/SkillRow';
import { SystemSkills } from './components/SystemSkills';
import { ToolbarSearch } from './components/ToolbarSearch';
import { PageButtons } from './pageButtons';

// The skills in list by name, then by where their folders are.
function byName(list: Skill[]) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
}

// The Skills page, which the sidebar's Skills row opens in the panel, in the chat's
// place: the skills you've found on this computer, each a folder with a SKILL.md in it,
// kept in the app's data folder (see SkillsPage.main.ts) and read from their folders each
// time the page opens. They're listed by name (SkillRow), with a search over them
// (ToolbarSearch); a click on one opens its details beside the list (SkillDetails), whose
// Remove asks first and then takes it off the list, leaving its folder as it is. Add
// skills opens the system's folder picker, then the popup that searches the folder picked
// and lets you choose which of its skills to add (AddSkillsDialog). With no skills yet,
// the page says how to add some. After yours come the skills that come with the app,
// its system skills, folded away under a line until you ask for them (SystemSkills); the
// search finds them too, and their details can't remove them.
//
// Its look: with no skills yet, a faint icon over a grey line and a grey button, under a
// hairline. The title is as the app's Performance page has it, in 21px semibold, with a
// line in 13px grey under it, and the search and Add skills at the right end, at the
// title's height, as the user asked, so the line under the title has the room to
// itself. The list is at most 768px wide, in the middle of what the details leave of the
// panel.
export function SkillsPage() {
  // The skills in the list, in the order they were added, or undefined until they're read.
  const [skills, setSkills] = useState<Skill[] | undefined>(undefined);
  // The system skills, which come with the app, and whether they're unfolded: folded
  // each time the page opens, until you ask for them.
  const [system, setSystem] = useState<Skill[]>([]);
  const [systemOpen, setSystemOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  // The folder being searched, numbered so each search starts afresh (searchIdSource), and
  // whether its popup is open.
  const searchIdSource = IdSource.useIdSource();
  const [folderSearch, setFolderSearch] = useState<{ folder: string; id: number } | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  // The skill whose Remove was clicked, and whether the popup asking about it is open.
  const [removing, setRemoving] = useState<Skill | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let current = true;
    window.skills
      .load()
      .then((list) => {
        if (current) setSkills(list);
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the skills:", error);
        if (current) setSkills([]);
      });
    window.skills
      .loadSystemSkills()
      .then((list) => {
        if (current) setSystem(list);
      })
      .catch((error: unknown) => console.error("Couldn't read the system skills:", error));
    return () => {
      current = false;
    };
  }, []);

  const list = skills ?? [];
  const needle = query.trim().toLowerCase();
  const matches = (skill: Skill) => `${skill.name} ${skill.description} ${skill.place}`.toLowerCase().includes(needle);
  const shown = byName(list).filter(matches);
  const systemShown = byName(system).filter(matches);
  // A system skill's details stay open only while it shows, unfolded.
  const selected = [...shown, ...(systemOpen ? systemShown : [])].find((skill) => skill.path === selectedPath);

  // The list as it is now, kept on screen and saved.
  function keep(next: Skill[]) {
    setSkills(next);
    window.skills.save(next.map((skill) => skill.path)).catch((error: unknown) => console.error("Couldn't save the skills:", error));
  }

  async function chooseFolder() {
    const folder = await window.skills.chooseFolder();
    if (!folder) return;
    setFolderSearch({ folder, id: searchIdSource.newId() });
    setAddDialogOpen(true);
  }

  function handleAddClick() {
    chooseFolder().catch((error: unknown) => console.error("Couldn't open the folder picker:", error));
  }

  function handleAdd(found: Skill[]) {
    keep([...list, ...found.filter((skill) => !list.some((each) => each.path === skill.path))]);
    setAddDialogOpen(false);
    setQuery('');
  }

  function handleChooseAnother() {
    setAddDialogOpen(false);
    handleAddClick();
  }

  function handleSelect(path: string) {
    setSelectedPath(path === selected?.path ? null : path);
  }

  function handleRemoveClick(skill: Skill) {
    setRemoving(skill);
    setConfirming(true);
  }

  function handleConfirmRemove() {
    if (removing) keep(list.filter((skill) => skill.path !== removing.path));
    setConfirming(false);
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <div className="flex h-full min-h-0">
      {/* The list sits in a column that stays where it is in the window as the details
          beside it open, close or change width (see ColumnArea.ref). */}
      <div
        ref={ColumnArea.ref}
        className="min-w-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="centre-column flex flex-col gap-6 px-4 pt-6 pb-8">
          <header className="flex items-start justify-between gap-4 px-2">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="text-heading text-foreground">Skills</h1>
              <p className="text-control text-pretty text-muted-foreground">
                Skills you've found on this computer, each a folder with a SKILL.md in it.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {(list.length > 0 || system.length > 0) && <ToolbarSearch query={query} onQueryChange={setQuery} />}
              <button type="button" onClick={handleAddClick} className={PageButtons.PRIMARY_SM}>
                Add skills
              </button>
            </div>
          </header>
          {skills && skills.length === 0 && (
            <div className="flex flex-col items-center gap-3 border-t border-border pt-12 pb-8 text-center">
              <BookOpen size={20} aria-hidden="true" className="text-passive" />
              <p className="max-w-[46ch] text-control text-muted-foreground">
                No skills yet. Add skills searches a folder you pick for skill folders, and you choose which to add.
              </p>
              <button type="button" onClick={handleAddClick} className={PageButtons.SECONDARY_SM}>
                Add skills
              </button>
            </div>
          )}
          {shown.length > 0 && (
            <section aria-label="Your skills" className="flex flex-col gap-0.5">
              {shown.map((skill) => (
                <SkillRow
                  key={skill.path}
                  skill={skill}
                  selected={skill.path === selected?.path}
                  onSelect={() => handleSelect(skill.path)}
                />
              ))}
            </section>
          )}
          {systemShown.length > 0 && (
            <SystemSkills
              skills={systemShown}
              open={systemOpen}
              selectedPath={selected?.path}
              onOpenChange={setSystemOpen}
              onSelect={handleSelect}
            />
          )}
          {needle !== '' && shown.length === 0 && systemShown.length === 0 && (
            <div className="flex flex-col items-center gap-1 py-12 text-center">
              <p className="text-control font-medium text-foreground">No skills match.</p>
              <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>
      {selected && (
        <SkillDetails
          key={selected.path}
          skill={selected}
          onClose={() => setSelectedPath(null)}
          onRemove={() => handleRemoveClick(selected)}
        />
      )}
      {folderSearch && (
        <AddSkillsDialog
          key={folderSearch.id}
          open={addDialogOpen}
          folder={folderSearch.folder}
          added={list}
          onClose={() => setAddDialogOpen(false)}
          onAdd={handleAdd}
          onChooseAnother={handleChooseAnother}
        />
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Remove ${removing?.name ?? 'this skill'} from Skills?`}
        description={removing ? `It comes off this list. Its folder stays where it is, at ${removing.path}.` : undefined}
        confirmLabel="Remove"
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
