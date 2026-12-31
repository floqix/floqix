import { useId } from 'react';
import type { Project } from '@/lib/bridge';
import type { CustomizationStore } from '@/lib/customization-store/customizationStore';
import { LoadingCustomizations } from '@/lib/customization-store/loadingCustomizations';
import type { SkillReference } from '../../lib/interfaces/SkillReference';
import { CustomizationRows } from './components/customization-rows/CustomizationRows';
import { CustomizationsLine } from './components/CustomizationsLine';
import { ProjectSelect } from './components/ProjectSelect';
import { CustomizationsFold } from './lib/customizationsFold';

// The project a task is for, under its name: Project, then the one of projects picked, whose
// ID is projectId, or none when it's left out, from a dropdown (ProjectSelect), through onChange. Where
// showsCustomizations, it also says which skills, MCP servers and plugins the project gives
// Claude, on top of what Claude has everywhere (customizations), as the user picked from a
// design review: how many beside it (CustomizationsLine), and their names under it
// (CustomizationRows), which that line folds away. onShowSkill shows one of its skills in the
// task's description, which names those in references. No project gives nothing, so there's
// nothing beside or under it. A screen reader hears the line as you pick another project.
//
// Its look: Project, in 13px grey, and the rows' titles under it share a column as wide as the
// longest of them, 12px before the button and the rows' names; the line is 8px after the
// button, or under it where there's no room beside it.
interface ProjectFieldProps {
  projects: Project[];
  projectId?: number;
  customizations: CustomizationStore;
  showsCustomizations: boolean;
  references: SkillReference[];
  onChange: (projectId?: number) => void;
  onShowSkill: (name: string) => void;
}

export function ProjectField({ projects, projectId, customizations, showsCustomizations, references, onChange, onShowSkill }: ProjectFieldProps) {
  const id = useId();
  const fold = CustomizationsFold.useCustomizationsFold();
  const shown = showsCustomizations && projects.some((project) => project.id === projectId);
  const ofProject = customizations.state();
  const ofLastProject = customizations.ofLastProject();

  return (
    <div className="grid grid-cols-[76px_minmax(0,1fr)] gap-x-3 gap-y-1.5">
      <label htmlFor={id} className="flex h-7 items-center text-control text-muted-foreground">
        Project
      </label>
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <ProjectSelect id={id} projects={projects} projectId={projectId} onChange={onChange} />
        <div aria-live="polite" className="max-w-full min-w-0">
          {shown && <CustomizationsLine customizations={ofProject} open={fold.isOpen()} onToggle={fold.toggle} onRetry={customizations.retry} />}
        </div>
      </div>
      {shown && fold.isOpen() && ofLastProject && (
        <CustomizationRows
          key={projectId}
          customizations={ofLastProject}
          references={references}
          hidden={ofProject instanceof LoadingCustomizations}
          onShowSkill={onShowSkill}
        />
      )}
    </div>
  );
}
