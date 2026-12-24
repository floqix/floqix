import { SidePanelSection } from '@/components/common/SidePanel';
import { DetailsPanel } from '@/pages/skill-sync-review/components/DetailsPanel';
import { HostIcon } from '@/pages/skill-sync-review/components/HostIcon';
import { SyncRow } from '@/pages/skill-sync-review/components/SyncRow';
import { DemoSync } from '@/pages/skill-sync-review/lib/demoSync';
import type { DemoSkill } from '@/pages/skill-sync-review/lib/interfaces/DemoSkill';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';

// A skill's details, with a section the app's don't have yet, Synced to: each container and
// project on a host, the folder the skill goes in there, how it stands, and a switch.
interface SkillSyncDetailsProps {
  sync: DemoSync;
  skill: DemoSkill;
  onClose: () => void;
}

export function SkillSyncDetails({ sync, skill, onClose }: SkillSyncDetailsProps) {
  return (
    <DetailsPanel title={skill.name} subtitle="pantry" onClose={onClose}>
      <SidePanelSection title="Description">
        <p className="text-body text-foreground">{skill.description}</p>
      </SidePanelSection>
      <SidePanelSection title="Synced to">
        <ul>
          {sync.targets().map((target) => (
            <SyncRow
              key={target.id}
              name={SyncWords.target(target)}
              icon={<HostIcon kind={target.kind} />}
              detail={`${target.folder}/${DemoSync.FOLDER}`}
              sync={sync.of(skill, target)}
              onTurn={(on) => sync.turn(skill, target, on)}
              onRetry={() => sync.copy(skill, target)}
            />
          ))}
        </ul>
        <p className="text-caption text-pretty text-muted-foreground">
          Every file in the skill's folder is copied, so keep secrets out of it. Edits go from your local machine to each host, never back.
        </p>
      </SidePanelSection>
    </DetailsPanel>
  );
}
