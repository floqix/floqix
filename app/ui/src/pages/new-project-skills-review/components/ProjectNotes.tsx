import { WifiOff } from '@mynaui/icons-react';
import { PickWords } from '../lib/pickWords';
import type { ProjectDraft } from '../lib/projectDraft';

// What a project's skills need said of where it is, if anything: that its host is offline, and what
// comes of that, and which skills Claude has there anyway, from the project's own .claude/skills.
interface ProjectNotesProps {
  draft: ProjectDraft;
}

export function ProjectNotes({ draft }: ProjectNotesProps) {
  const host = draft.host();
  const { ownSkills } = draft.started;
  if (!host.offline && !ownSkills) return null;

  return (
    <div className="flex flex-col gap-1 text-small-relaxed text-pretty text-muted-foreground">
      {host.offline && (
        <p className="flex gap-1.5">
          <span className="flex h-[1lh] items-center">
            <WifiOff size={14} aria-hidden="true" className="shrink-0 text-passive" />
          </span>
          {host.name} is offline. What you pick is copied once it's back.
        </p>
      )}
      {ownSkills && <p>Claude also has {PickWords.listed(ownSkills)}, from the project's own .claude/skills.</p>}
    </div>
  );
}
