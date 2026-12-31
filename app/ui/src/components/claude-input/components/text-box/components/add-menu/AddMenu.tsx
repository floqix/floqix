import { useRef, useState, type ChangeEvent } from 'react';
import { DropdownMenu } from 'radix-ui';
import { AddButton } from '@/components/common/AddButton';
import type { Host, SessionSkill } from '@/lib/bridge';
import { FilesItem } from './components/FilesItem';
import { SkillList } from './components/skill-list/SkillList';
import { SkillsItem } from './components/SkillsItem';
import { SkillsPill } from './components/SkillsPill';
import { MenuPlacement } from './lib/menuPlacement';
import { RecentSkills } from './lib/recentSkills';
import { SkillLibrary } from './lib/skillLibrary';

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
// session works in (folder), and the project it's in, by its ID (projectId; see
// SessionSkill), as the chat opens and again as the menu opens or the pill is pointed at,
// so the list shows what the Skills page has now. Its Manage skills opens the page of the
// project the session is in, where you turn them on or off for all of its sessions
// (onOpenProjectSkills), or for a session in none, the Skills page (onOpenSkills), as Open Skills
// does while there are no skills yet.
//
// A skill can't be installed in a session in a container or on an SSH host (host), as Claude
// there can't reach its folder, but has the copies of those that are on in the project. So there,
// Skills opens the project's page at once, and the pill is hidden.
//
// The menu sits on the text box, 6px above its top edge, as wide as it and lined up
// with its left edge, whatever width the window takes while it's open (see
// MenuPlacement): a white panel with 10px corners, a faint edge and a soft shadow, 4px of
// padding and 1px between rows, headed "Add" in 10px widely spaced grey. It grows in from
// 98% and fades in over 150ms, and fades out over 100ms. Up and Down move between rows,
// Enter or a click chooses one, and Escape or a click outside closes it, as with any menu;
// in the list, Escape goes back to the rows first (see SkillList).
interface AddMenuProps {
  projectId?: number;
  folder?: string;
  host?: Host;
  skills: string[];
  onAttach: (files: File[]) => void;
  onSkillsChange: (skills: string[]) => void;
  onOpenProjectSkills?: () => void;
  onOpenSkills: () => void;
}

export function AddMenu({ projectId, folder, host, skills, onAttach, onSkillsChange, onOpenProjectSkills, onOpenSkills }: AddMenuProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // Whether the list of skills shows in place of the menu's first rows.
  const [listsSkills, setListsSkills] = useState(false);
  // Where the panel goes, from the + to the text box around it.
  const placement = MenuPlacement.useMenuPlacement(triggerRef, open);
  const onHost = host !== undefined;
  // The skills on the Skills page (see SkillLibrary).
  const library = SkillLibrary.useSkillLibrary({ projectId, folder, hostId: host?.id });

  // Opens the menu, on its first rows or on the list (onList), with the skills read again.
  function openOn(onList: boolean) {
    library.read();
    setListsSkills(onList);
    setOpen(true);
  }

  function handleOpenChange(next: boolean) {
    if (next) openOn(false);
    else setOpen(false);
  }

  function handleEscapeKeyDown(event: KeyboardEvent) {
    // In the list, Escape clears the search, then goes back to the first rows (see
    // SkillList), from anywhere in it.
    if (!listsSkills) return;
    event.preventDefault();
    if (!(event.target instanceof HTMLInputElement)) setListsSkills(false);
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
    const adding = !skills.includes(skill.path);
    onSkillsChange(adding ? [...skills, skill.path] : skills.filter((each) => each !== skill.path));
    if (adding) RecentSkills.remember(skill.path);
  }

  function handleManage() {
    setOpen(false);
    if (onOpenProjectSkills) onOpenProjectSkills();
    else onOpenSkills();
  }

  function handleOpenSkills() {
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
            {!listsSkills ? (
              <>
                <DropdownMenu.Label className="px-2 py-1.5 text-micro-wide text-passive">
                  Add
                </DropdownMenu.Label>
                <FilesItem onPick={handlePickFiles} />
                <SkillsItem installed={skills.length} onHost={onHost} onOpen={() => setListsSkills(true)} onOpenProject={handleManage} />
              </>
            ) : (
              <SkillList
                library={library.skills()}
                failed={library.failed()}
                installed={skills}
                recent={RecentSkills.list()}
                onToggle={handleToggle}
                onBack={() => setListsSkills(false)}
                onManage={handleManage}
                onOpenSkills={handleOpenSkills}
              />
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {!onHost && <SkillsPill installed={skills.length} onOpen={() => openOn(true)} onPrepare={library.read} />}
    </>
  );
}
