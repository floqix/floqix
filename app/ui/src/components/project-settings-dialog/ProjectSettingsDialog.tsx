import { useRef, type RefObject } from 'react';
import { Dialog } from '@/components/common/dialog/Dialog';
import type { Host, Project } from '@/lib/bridge';
import { ProjectSettingsForm } from './components/project-settings-form/ProjectSettingsForm';

// A project's settings (project, on the host named host, if it's on one), in a dialog over
// the window while open is set: its name, its folder, and under Advanced, the limit on its
// concurrent sessions (see ProjectSettingsForm). Save hands the name, the folder and the limit to onSave
// and closes the dialog, through onOpenChange(false); Cancel, the ✕, Escape and a click
// outside close it without saving. It starts on the name, or, opened to change the limit
// (forLimit), as from a session that waits its turn, on the limit's number, with Advanced
// expanded. returnFocusTo is what gets the focus back when it closes (see Dialog).
interface ProjectSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>;
  host?: Pick<Host, 'id' | 'name' | 'linux'>;
  forLimit?: boolean;
  returnFocusTo?: RefObject<HTMLElement | null>;
  onSave: (settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) => void;
}

export function ProjectSettingsDialog({ open, onOpenChange, project, host, forLimit = false, returnFocusTo, onSave }: ProjectSettingsDialogProps) {
  const numberRef = useRef<HTMLInputElement>(null);

  function handleSave(settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) {
    onSave(settings);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Project settings" focusOnOpen={forLimit ? numberRef : undefined} returnFocusTo={returnFocusTo}>
      <ProjectSettingsForm project={project} host={host} startsOnLimit={forLimit} numberRef={numberRef} onSave={handleSave} />
    </Dialog>
  );
}
