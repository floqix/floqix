import { Fragment, type Ref } from 'react';
import { Minus, Plus, Square, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { HostRow } from '@/components/sidebar/components/projects-section/components/host-row/HostRow';
import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';
import type { Host } from '@/lib/bridge';
import type { DemoProjects } from '@/pages/new-project-container-review/lib/demoProjects';
import type { DemoProject } from '@/pages/new-project-container-review/lib/interfaces/DemoProject';
import { DemoChat } from './components/DemoChat';
import { DemoSessionRow } from './components/DemoSessionRow';

// A small copy of the app's window, for a demo to show New project in place: the title
// bar as the app draws it on Windows, with the window's buttons drawn but doing nothing;
// the sidebar, with the Sessions heading folded and the Projects heading, whose + opens
// New project (onNewProject); and beside it the chat of the session whose row is
// selected.
//
// The projects and containers are the demo's (projects), drawn by the app's own rows:
// this computer's projects first, then each container's, with the container's name in a
// badge, as the sidebar has them (see ProjectsSection). A container with no projects yet
// has its row (HostRow), which says New project, and opens it in the container
// (onNewProjectOn); its ⋯ removes it. The container on the host numbered glowHostId
// lights up, as one just added does, with its button as glowRowRef, for the popups to give
// focus to, and then onGlowEnd. A project's row folds its sessions away, and a session's
// row opens its chat; the other buttons do nothing here.
interface DemoWindowProps {
  projects: DemoProjects;
  glowHostId?: number;
  glowRowRef?: Ref<HTMLButtonElement>;
  onGlowEnd?: () => void;
  onNewProject: () => void;
  onNewProjectOn: (hostId: number) => void;
}

export function DemoWindow({ projects, glowHostId, glowRowRef, onGlowEnd, onNewProject, onNewProjectOn }: DemoWindowProps) {
  const openSession = projects.openSession();

  // What the parts that do nothing here call.
  function ignore() {}

  function handleNewProject() {
    onNewProject();
  }

  function handleGlowEnd() {
    onGlowEnd?.();
  }

  // A project's row, with its sessions under it, and the name of the host it's on, if any.
  function projectItem(project: DemoProject, host?: Host) {
    return (
      <ProjectItem
        key={project.id}
        name={project.name}
        path={project.path}
        host={host?.name}
        open={project.open}
        onToggle={() => projects.toggleProject(project.id)}
        onNewSession={ignore}
        onRename={ignore}
        onDelete={ignore}
      >
        <div className="flex flex-col gap-0.5">
          {projects.sessionsOf(project.id).map((session) => (
            <DemoSessionRow
              key={session.id}
              title={session.title}
              minutesAgo={session.minutesAgo}
              selected={session.id === openSession?.id}
              onOpen={() => projects.open(session.id)}
            />
          ))}
        </div>
      </ProjectItem>
    );
  }

  return (
    <div className="relative flex h-[400px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
      <div className="flex h-9 shrink-0 items-center justify-end">
        <div aria-hidden="true" className="flex h-full">
          <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
            <Minus size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
          </span>
          <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
            <Square size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
          </span>
          <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
            <X size={14} />
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="flex w-[260px] shrink-0 flex-col overflow-y-auto pb-2 [scrollbar-width:none]">
          <SectionHeading label="Sessions" open={false} onToggle={ignore}>
            <IconButton label="New session">
              <Plus size={14} aria-hidden="true" />
            </IconButton>
          </SectionHeading>
          <SectionHeading label="Projects" open onToggle={ignore}>
            <IconButton label="New project" tooltip="New project" onClick={handleNewProject}>
              <Plus size={14} aria-hidden="true" />
            </IconButton>
          </SectionHeading>
          <div className="flex flex-col gap-0.5 px-2 pt-0.5">
            {projects
              .projects()
              .filter((project) => project.hostId === undefined)
              .map((project) => projectItem(project))}
            {projects.hosts().map((host) => {
              const hostProjects = projects.projects().filter((project) => project.hostId === host.id);
              const glowing = host.id === glowHostId;
              return (
                <Fragment key={`host-${host.id}`}>
                  {hostProjects.length === 0 && (
                    <HostRow
                      ref={glowing ? glowRowRef : undefined}
                      host={host}
                      status="connected"
                      hasProjects={false}
                      justAdded={glowing}
                      onRetry={ignore}
                      onNewProject={() => onNewProjectOn(host.id)}
                      onRemove={() => projects.removeHost(host.id)}
                      onGlowEnd={handleGlowEnd}
                    />
                  )}
                  {hostProjects.map((project) => projectItem(project, host))}
                </Fragment>
              );
            })}
          </div>
        </div>

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          {openSession && <DemoChat key={openSession.id} message={openSession.message} reply={openSession.reply} />}
        </div>
      </div>
    </div>
  );
}
