import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillPanel } from './SkillPanel';
import { SyncAnswer } from './SyncAnswer';

// Option B: the side panel opens on one sentence and one button, with only the projects that need
// something under them, and the rest folded away (SyncAnswer).
export function OneAnswerDemo() {
  return (
    <DemoFrame sidePanel hint="Press Resync 4 projects and watch the card empty. Unfold 3 synced or 1 offline to see the rest.">
      {(sync) => (
        <ListWithPanel
          sync={sync}
          panel={(skill, covering, onClose) => (
            <SkillPanel
              key={skill.name}
              skill={skill}
              storageKey="review-skill-resync-b"
              covering={covering}
              quietActions={sync.summaryOf(skill.name).due().length > 0}
              lead={<SyncAnswer sync={sync} skill={skill} />}
              onClose={onClose}
            />
          )}
        />
      )}
    </DemoFrame>
  );
}
