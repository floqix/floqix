import { useRef, useState } from 'react';
import { Plus } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { ProjectSettingsDialog } from '@/components/project-settings-dialog/ProjectSettingsDialog';
import { ProjectMenu } from '@/components/sidebar/components/projects-section/components/project-item/components/ProjectMenu';
import type { Project } from '@/lib/bridge';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';

// What you can do to a project (listing) at the end of its row, the same as at the end of its
// row in the sidebar, with the same names: the +, which starts a session in it, and the ⋮, with
// Rename (onRename), Project settings, in the app's own dialog, and Delete project, which asks
// first. As either dialog closes, the + gets the focus back, as the ⋮ can't be reached from here.
interface ProjectActionsProps {
  demo: DemoSessions;
  listing: ProjectListing;
  onRename: () => void;
}

export function ProjectActions({ demo, listing, onRename }: ProjectActionsProps) {
  const { project, host } = listing;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const newSessionRef = useRef<HTMLButtonElement>(null);
  const folderStays = host ? `The project's folder on ${host.name} stays as it is.` : "The project's folder stays as it is.";

  function handleNewSession() {
    demo.addTab(project.id);
  }

  function handleOpenSettings() {
    setSettingsOpen(true);
  }

  function handleSaveSettings(settings: Pick<Project, 'name' | 'maxConcurrentSessions'>) {
    demo.saveProject(project.id, settings);
  }

  function handleDeleteRequest() {
    setConfirming(true);
  }

  function handleDelete() {
    setConfirming(false);
    demo.deleteProject(project.id);
  }

  return (
    <span className="flex shrink-0 items-center justify-end gap-0.5">
      <IconButton ref={newSessionRef} label={`New session in ${project.name}`} tooltip="New session" onClick={handleNewSession}>
        <Plus size={14} aria-hidden="true" />
      </IconButton>
      <ProjectMenu name={project.name} onRename={onRename} onOpenSettings={handleOpenSettings} onDelete={handleDeleteRequest} />
      <ProjectSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        project={project}
        host={host?.name}
        returnFocusTo={newSessionRef}
        onSave={handleSaveSettings}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Are you sure you want to delete this project?"
        description={`Its sessions and their conversations are deleted. ${folderStays} This can't be undone.`}
        confirmLabel="Delete"
        returnFocusTo={newSessionRef}
        onConfirm={handleDelete}
      />
    </span>
  );
}
