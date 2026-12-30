import { LayoutGroup } from 'motion/react';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { NoProjects } from './NoProjects';
import { ResyncAllButton } from './ResyncAllButton';
import { SkillPanel } from './SkillPanel';
import { VersionTimeline } from './VersionTimeline';

// Option C: the side panel shows the skill's versions down a line, each with the projects that
// have it, so you see how far behind each one is (VersionTimeline).
export function VersionsDemo() {
  return (
    <DemoFrame sidePanel hint="Resync a group and its projects move up to your version. Then press Edit code-review: every project falls a version behind.">
      {(sync) => (
        <ListWithPanel
          sync={sync}
          panel={(skill, covering, onClose) => (
            <SkillPanel key={skill.name} skill={skill} storageKey="review-skill-resync-c" covering={covering} onClose={onClose}>
              <section data-sync-area tabIndex={-1} aria-label="Projects by version" className="flex flex-col gap-3 outline-none">
                <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <h3 className="text-small font-medium text-muted-foreground">Versions</h3>
                  <ResyncAllButton sync={sync} skill={skill.name} beside />
                </div>
                {sync.copiesOf(skill.name).length === 0 ? (
                  <NoProjects skill={skill.name} />
                ) : (
                  <LayoutGroup id="review-skill-resync-c">
                    <VersionTimeline sync={sync} skill={skill} />
                  </LayoutGroup>
                )}
              </section>
            </SkillPanel>
          )}
        />
      )}
    </DemoFrame>
  );
}
