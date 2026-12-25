import { SidePanelSection } from '@/components/common/SidePanel';
import type { Skill, SyncTarget } from '@/lib/bridge';
import { SyncRow } from './components/SyncRow';

// The part of a skill's details that says where it's synced, and has you choose: a row for
// each container and each project on an SSH host (targets), with the folder the skill goes
// in there, how it stands, and a switch (SyncRow). Under them is what syncing does with the
// skill's files, as everything in its folder leaves the local machine.
interface SyncedToProps {
  skill: Skill;
  targets: SyncTarget[];
}

export function SyncedTo({ skill, targets }: SyncedToProps) {
  return (
    <SidePanelSection title="Synced to">
      <ul>
        {targets.map((target) => (
          <SyncRow key={`${target.host.id} ${target.folder}`} skill={skill} target={target} />
        ))}
      </ul>
      <p className="text-caption text-pretty text-muted-foreground">
        Every session there can use it. Every file in the skill's folder is copied, so keep secrets out of it. Edits go from your local machine to each
        host, never back.
      </p>
    </SidePanelSection>
  );
}
