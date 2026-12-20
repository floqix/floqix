import { Fragment, useEffect, useRef, useState, type ComponentProps } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SessionList } from '@/components/sidebar/components/session-list/SessionList';
import type { Host, Project, Tab } from '@/lib/bridge';
import { HostStatuses } from '@/lib/hostStatuses';
import { HostRow } from './components/host-row/HostRow';
import { NewProjectDialog } from './components/new-project-dialog/NewProjectDialog';
import { ProjectItem } from './components/project-item/ProjectItem';

// Whether the section shows its projects, remembered between runs: "false" once folded.
const OPEN_KEY = 'sidebar-projects-open';

// The sidebar's Projects section: the projects (projects, each { id, name, path, open }),
// under the "Projects" heading (SectionHeading), which folds them away and brings them
// back. The + at its end, which says "New project" when you point at it, opens the New
// project popup (NewProjectDialog), which hands the project to onAddProject({ name, path,
// hostId }), on this computer or on one of the hosts (hosts), and a host it adds to
// onAddHost({ name, address }). The sidebar remembers between runs whether the section is
// folded. When a session in it is selected while it's folded (selectedId), such as a new
// one from a project's +, or a project is added, it opens again to show it, which isn't
// remembered.
//
// Each project is a ProjectItem, with its sessions (those of tabs, the sessions in
// projects, whose projectId is its id) under it while it's open, a SessionList as under
// Sessions, which selectedId and what else it's given (listProps: onSelectTab,
// onRenameTab, onDeleteTab, onTabSeenChange and onReorderTabs) go to. A project's row
// folds its sessions away (onToggleProject(id)), its + starts a session in it
// (onAddTab(id)), and its ⋯ renames it (onRenameProject(id, name)) or deletes it
// (onDeleteProject(id)).
//
// While any of a project's sessions are unread, or wait on you to allow something
// (asking), the project's name is semibold and says how many, and so does the heading
// for the sessions in all the projects.
//
// This computer's projects come first, then each host's, in the order the hosts were
// added, each with the host's name in a badge. While the app can't reach a host (see
// HostStatuses), a row over its projects says so (HostRow), even when it has none, where
// a click tries again and its ⋯ removes the host (onRemoveHost(id)). A host the app has
// reached has that row only while it has no projects, where a click opens the New project
// popup on it. A host the New project popup adds, once Add a host has reached it, is
// marked reached, and its row lights up as it comes, with focus on it, as the user asked,
// the section opening to show it.
interface ProjectsSectionProps extends Omit<ComponentProps<typeof SessionList>, 'tabs' | 'selectedId'> {
  projects: Project[];
  hosts: Host[];
  tabs: Tab[];
  selectedId: number | null;
  onAddTab: (projectId: number) => void;
  onAddProject: (project: Pick<Project, 'name' | 'path' | 'hostId'>) => void;
  onToggleProject: (id: number) => void;
  onRenameProject: (id: number, name: string) => void;
  onDeleteProject: (id: number) => void;
  onAddHost: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
  onRemoveHost: (id: number) => void;
}

export function ProjectsSection({
  projects,
  hosts,
  tabs,
  selectedId,
  onAddTab,
  onAddProject,
  onToggleProject,
  onRenameProject,
  onDeleteProject,
  onAddHost,
  onRemoveHost,
  ...listProps
}: ProjectsSectionProps) {
  const [open, setOpen] = useState(() => localStorage.getItem(OPEN_KEY) !== 'false');
  const [creating, setCreating] = useState(false);
  // The host the New project popup opens on, when it opens from a host's row.
  const [newProjectHostId, setNewProjectHostId] = useState<number | undefined>(undefined);
  // The host just added, whose row lights up, and that row's button, which the popups
  // that added it give focus to as they close.
  const [justAddedId, setJustAddedId] = useState<number | null>(null);
  const justAddedRow = useRef<HTMLButtonElement>(null);
  const shownSelection = useRef(selectedId);
  const hostStatuses = HostStatuses.useHostStatuses();

  useEffect(() => {
    if (selectedId === shownSelection.current) return;
    shownSelection.current = selectedId;
    if (tabs.some((tab) => tab.id === selectedId)) setOpen(true);
  }, [selectedId, tabs]);

  function handleToggle() {
    setOpen(!open);
    localStorage.setItem(OPEN_KEY, String(!open));
  }

  function handleNewProject() {
    setNewProjectHostId(undefined);
    setCreating(true);
  }

  function handleNewProjectOn(hostId: number) {
    setNewProjectHostId(hostId);
    setCreating(true);
  }

  function handleCreate(project: Pick<Project, 'name' | 'path' | 'hostId'>) {
    setCreating(false);
    setOpen(true);
    onAddProject(project);
  }

  // A host the New project popup adds, which Add a host has just reached.
  function handleAddHost(host: Pick<Host, 'name' | 'address' | 'reach'>) {
    const added = onAddHost(host);
    hostStatuses.reached(added.id);
    setJustAddedId(added.id);
    setOpen(true);
    return added;
  }

  // A project's row, with its sessions under it, and the name of the host it's on, if any.
  function projectItem(project: Project, host?: Host) {
    const projectTabs = tabs.filter((tab) => tab.projectId === project.id);
    return (
      <ProjectItem
        key={project.id}
        name={project.name}
        path={project.path}
        host={host?.name}
        open={project.open}
        unread={projectTabs.filter((tab) => tab.unseen || tab.asking).length}
        hasForks={projectTabs.some((tab) => tab.folder)}
        onToggle={() => onToggleProject(project.id)}
        onNewSession={() => onAddTab(project.id)}
        onRename={(name) => onRenameProject(project.id, name)}
        onDelete={() => onDeleteProject(project.id)}
      >
        <SessionList tabs={projectTabs} selectedId={selectedId} {...listProps} />
      </ProjectItem>
    );
  }

  return (
    <section aria-label="Projects" className="flex shrink-0 flex-col">
      <SectionHeading
        label="Projects"
        open={open}
        unread={tabs.filter((tab) => tab.unseen || tab.asking).length}
        onToggle={handleToggle}
      >
        <IconButton label="New project" tooltip="New project" onClick={handleNewProject}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      {open && (
        <div className="flex flex-col gap-0.5 px-2 pt-0.5">
          {projects.filter((project) => project.hostId === undefined).map((project) => projectItem(project))}
          {hosts.map((host) => {
            const status = hostStatuses.statusOf(host.id);
            const hostProjects = projects.filter((project) => project.hostId === host.id);
            const justAdded = host.id === justAddedId;
            return (
              <Fragment key={`host-${host.id}`}>
                {(status !== 'connected' || hostProjects.length === 0) && (
                  <HostRow
                    ref={justAdded ? justAddedRow : undefined}
                    host={host}
                    status={status}
                    hasProjects={hostProjects.length > 0}
                    justAdded={justAdded}
                    onRetry={() => hostStatuses.retry(host.id)}
                    onNewProject={() => handleNewProjectOn(host.id)}
                    onRemove={() => onRemoveHost(host.id)}
                    onGlowEnd={() => setJustAddedId(null)}
                  />
                )}
                {hostProjects.map((project) => projectItem(project, host))}
              </Fragment>
            );
          })}
        </div>
      )}
      <NewProjectDialog
        open={creating}
        hosts={hosts}
        initialHostId={newProjectHostId}
        focusOnHostAdded={justAddedRow}
        onOpenChange={setCreating}
        onCreate={handleCreate}
        onAddHost={handleAddHost}
      />
    </section>
  );
}
