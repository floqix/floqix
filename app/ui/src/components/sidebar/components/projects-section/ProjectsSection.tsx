import { Fragment, useRef, useState, type ComponentProps } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SessionList } from '@/components/sidebar/components/session-list/SessionList';
import { LatestTaskStart } from '@/components/sidebar/lib/latestTaskStart';
import { SectionFold } from '@/components/sidebar/lib/sectionFold';
import type { Host, Project, Tab } from '@/lib/bridge';
import { HostStatuses } from '@/services/hostStatuses';
import { NewProjectOpener, type NewProjectStart } from '@/services/newProjectOpener';
import { HostRow } from './components/host-row/HostRow';
import { NewProjectDialog } from './components/new-project-dialog/NewProjectDialog';
import { ProjectItem } from './components/project-item/ProjectItem';

// The sidebar's Projects section: the projects (projects, each { id, name, path, open }),
// under the "Projects" heading (SectionHeading), which folds them away and brings them
// back. The + at its end, which says "New project" when you point at it, opens the New
// project dialog (NewProjectDialog), which hands the project to onAddProject({ name,
// path, hostId }), on the local machine or on one of the hosts (hosts), and a host it
// adds to onAddHost({ name, address }). The sidebar remembers between runs whether the
// section is folded. When a session in it is selected while it's folded (selectedId),
// such as a new one from a project's +, or a project is added, it opens again to show it,
// which isn't remembered (see SectionFold).
//
// Each project is a ProjectItem, with its sessions (those of tabs, the sessions in
// projects, whose projectId is its ID) under it while it's open, a SessionList as under
// Sessions, which selectedId and what else it's given (listProps: positionInLineOf,
// onSelectTab, onRenameTab, onDeleteTab, onTabReadChange and onReorderTabs) go to. A
// project's row folds its sessions away (onToggleProject(id)), its + starts a session in it
// (onAddTab(id)), and its ⋮ renames it (onRenameProject(id, name)), opens its settings
// (onSaveProjectSettings(id, settings)) or deletes it (onDeleteProject(id)).
//
// While any of a project's sessions are unread, or wait on you to allow something
// (asking), the project's name is semibold and says how many, and so does the heading
// for the sessions in all the projects. As Claude starts on a task in one, its row lights
// up, or while it's folded away, what it's folded under: its project's row, or the heading
// (see LatestTaskStart).
//
// The local machine's projects come first, then each host's, in the order the hosts were
// added, each with the host's name in a badge. While the app can't reach a host (see
// HostStatuses), a row over its projects says so (HostRow), even when it has none, where
// a click tries again and its ⋮ removes the host (onRemoveHost(id)). A host the app has
// reached has that row only while it has no projects, where a click opens the New project
// dialog on it. A host the New project dialog adds, once Add a container has reached it,
// is marked reached, the section opening to show it, and the dialog goes on to the
// project in it. Should the dialog close without a project, the host's row lights up,
// with focus on it, as the user asked. The Hosts page opens the same dialog, to add a
// host or for a project on one (see NewProjectOpener).
interface ProjectsSectionProps extends Omit<ComponentProps<typeof SessionList>, 'tabs' | 'selectedId'> {
  projects: Project[];
  hosts: Host[];
  tabs: Tab[];
  selectedId: number | null;
  onAddTab: (projectId: number) => void;
  onAddProject: (project: Pick<Project, 'name' | 'path' | 'hostId' | 'maxConcurrentSessions'>) => void;
  onToggleProject: (id: number) => void;
  onRenameProject: (id: number, name: string) => void;
  onSaveProjectSettings: (id: number, settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) => void;
  onDeleteProject: (id: number) => void;
  onAddHost: (host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) => Host;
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
  onSaveProjectSettings,
  onDeleteProject,
  onAddHost,
  onRemoveHost,
  ...listProps
}: ProjectsSectionProps) {
  const fold = SectionFold.useSectionFold('projects', tabs, selectedId);
  const open = fold.isOpen();
  const [creating, setCreating] = useState(false);
  // Where the New project dialog starts, when it opens from a host's row or the Hosts page.
  const [newProjectStart, setNewProjectStart] = useState<NewProjectStart>({});
  // The host the New project dialog added while it was open, if any.
  const [addedInDialogId, setAddedInDialogId] = useState<number | null>(null);
  // The host just added, whose row lights up, and that row's button, which the dialog
  // that added it gives focus to as it closes.
  const [justAddedId, setJustAddedId] = useState<number | null>(null);
  const justAddedRow = useRef<HTMLButtonElement>(null);
  const hostStatuses = HostStatuses.useHostStatuses();
  NewProjectOpener.useOnOpen(openNewProject);

  function handleToggle() {
    fold.toggle();
  }

  function openNewProject(start: NewProjectStart) {
    setNewProjectStart(start);
    setAddedInDialogId(null);
    setCreating(true);
  }

  function handleNewProject() {
    openNewProject({});
  }

  function handleNewProjectOn(hostId: number) {
    openNewProject({ hostId });
  }

  // The dialog closing without a project shows where a host it added went.
  function handleCreatingChange(next: boolean) {
    setCreating(next);
    if (!next) setJustAddedId(addedInDialogId);
  }

  function handleCreate(project: Pick<Project, 'name' | 'path' | 'hostId' | 'maxConcurrentSessions'>) {
    setCreating(false);
    fold.show();
    onAddProject(project);
  }

  // A host the New project dialog adds, which Add a container or Add a host has just
  // reached.
  function handleAddHost(host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) {
    const added = onAddHost(host);
    hostStatuses.reached(added.id);
    setAddedInDialogId(added.id);
    fold.show();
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
        host={host}
        maxConcurrentSessions={project.maxConcurrentSessions}
        open={project.open}
        unread={projectTabs.filter((tab) => tab.unseen || tab.asking).length}
        taskStartedAt={LatestTaskStart.among(projectTabs)}
        hasWorktrees={projectTabs.some((tab) => tab.folder)}
        onToggle={() => onToggleProject(project.id)}
        onNewSession={() => onAddTab(project.id)}
        onRename={(name) => onRenameProject(project.id, name)}
        onSaveSettings={(settings) => onSaveProjectSettings(project.id, settings)}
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
        taskStartedAt={LatestTaskStart.among(tabs)}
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
        initialHostId={newProjectStart.hostId}
        initialStep={newProjectStart.step}
        focusOnHostAdded={justAddedRow}
        onOpenChange={handleCreatingChange}
        onCreate={handleCreate}
        onAddHost={handleAddHost}
      />
    </section>
  );
}
