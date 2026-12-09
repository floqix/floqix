import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { DropdownMenu } from 'radix-ui';
import { AddButton } from '@/components/common/AddButton';
import type { SessionSkill } from '@/lib/bridge';
import { FilesItem } from './components/FilesItem';
import { SkillList } from './components/skill-list/SkillList';
import { SkillsItem } from './components/SkillsItem';
import { SkillsPill } from './components/SkillsPill';
import type { Placement } from './lib/Placement';
import { RecentSkills } from './lib/recentSkills';

// The + at the start of the row under the text box (AddButton), and the menu it opens of
// things to add: files to attach to the message (FilesItem), which opens the system's
// file picker and hands the files you pick, any number, to onAttach; and Skills
// (SkillsItem), which shows the list of the skills on the Skills page in the menu's place
// (SkillList), to install them in the chat's session.
// The + keeps its 7% fill while the menu is open.
//
// The session's skills (skills, by folder, in the order they were installed) go to
// onSkillsChange as you install and uninstall them. Once it has any, a pill after the +
// says how many (SkillsPill), and opens the list. The list is read for the folder the
// session works in (folder; see SessionSkill), as the chat opens and again as the menu
// opens or the pill is pointed at, so the list shows what the Skills page has now. Its
// Manage skills opens the Skills page (onOpenSkills).
//
// The menu sits on the text box, 6px above its top edge, as wide as it and lined up
// with its left edge, measured as it opens: a white panel with 10px corners, a faint
// edge and a soft shadow, 4px of padding and 1px between rows, headed "Add" in 10px
// widely spaced grey. It grows in from 98% and fades in over 150ms, and fades out over
// 100ms. Up and Down move between rows, Enter or a click chooses one, and Escape or a
// click outside closes it, as with any menu; in the list, Escape goes back to the rows
// first (see SkillList).
interface AddMenuProps {
  folder: string | undefined;
  skills: string[];
  onAttach: (files: File[]) => void;
  onSkillsChange: (skills: string[]) => void;
  onOpenSkills: () => void;
}

export function AddMenu({ folder, skills, onAttach, onSkillsChange, onOpenSkills }: AddMenuProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Where the panel goes, from the + to the text box around it.
  const [placement, setPlacement] = useState<Placement>();
  const [open, setOpen] = useState(false);
  // The menu's first rows, or the list of skills in their place.
  const [view, setView] = useState<'menu' | 'skills'>('menu');
  // The skills on the Skills page, undefined until they're read, and whether reading
  // them failed.
  const [library, setLibrary] = useState<SessionSkill[]>();
  const [failed, setFailed] = useState(false);

  function readLibrary() {
    window.skills
      .forSession(folder)
      .then((list) => {
        setLibrary(list);
        setFailed(false);
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the skills:", error);
        setFailed(true);
      });
  }

  useEffect(readLibrary, [folder]);

  // Opens the menu, on its first rows or on the list.
  function openOn(next: 'menu' | 'skills') {
    const trigger = triggerRef.current;
    const form = trigger?.closest('form');
    if (trigger && form) {
      const button = trigger.getBoundingClientRect();
      const box = form.getBoundingClientRect();
      setPlacement({ lift: button.top - box.top + 6, shift: box.left - button.left, width: box.width });
    }
    readLibrary();
    setView(next);
    setOpen(true);
  }

  function handleOpenChange(next: boolean) {
    if (next) openOn('menu');
    else setOpen(false);
  }

  function handleEscapeKeyDown(event: KeyboardEvent) {
    // In the list, Escape clears the search, then goes back to the first rows (see
    // SkillList), from anywhere in it.
    if (view !== 'skills') return;
    event.preventDefault();
    if (!(event.target instanceof HTMLInputElement)) setView('menu');
  }

  function handlePickFiles() {
    pickerRef.current?.click();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onAttach(Array.from(event.target.files ?? []));
    // Emptied, so picking the same file again still counts as a change.
    event.target.value = '';
  }

  function handleToggle(skill: SessionSkill) {
    if (skills.includes(skill.path)) {
      onSkillsChange(skills.filter((each) => each !== skill.path));
    } else {
      onSkillsChange([...skills, skill.path]);
      RecentSkills.remember(skill.path);
    }
  }

  function handleManage() {
    setOpen(false);
    onOpenSkills();
  }

  return (
    <>
      <input ref={pickerRef} type="file" multiple hidden onChange={handleChange} />
      <DropdownMenu.Root open={open} onOpenChange={handleOpenChange}>
        <DropdownMenu.Trigger asChild>
          <AddButton ref={triggerRef} title="Add files or skills" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="top"
            align="start"
            sideOffset={placement?.lift}
            alignOffset={placement?.shift}
            avoidCollisions={false}
            style={placement ? { width: placement.width } : undefined}
            onEscapeKeyDown={handleEscapeKeyDown}
            className="z-50 flex min-w-[14rem] origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] rounded-lg border border-border-overlay bg-popover p-1 shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
          >
            {view === 'menu' ? (
              <>
                <DropdownMenu.Label className="px-2 py-1.5 text-micro-wide text-passive">
                  Add
                </DropdownMenu.Label>
                <FilesItem onPick={handlePickFiles} />
                <SkillsItem installed={skills.length} onOpen={() => setView('skills')} />
              </>
            ) : (
              <SkillList
                library={library}
                failed={failed}
                installed={skills}
                recent={RecentSkills.list()}
                onToggle={handleToggle}
                onBack={() => setView('menu')}
                onManage={handleManage}
              />
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <SkillsPill installed={skills.length} onOpen={() => openOn('skills')} onPrepare={readLibrary} />
    </>
  );
}
