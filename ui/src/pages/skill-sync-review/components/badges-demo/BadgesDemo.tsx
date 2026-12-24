import { SkillsListDemo } from '@/pages/skill-sync-review/components/skills-list-demo/SkillsListDemo';
import { SyncBadges } from './components/SyncBadges';

// Option B's demo: a badge for each host at the end of each row.
export function BadgesDemo() {
  return <SkillsListDemo hint="Each row names where its skill is. Click one to choose where it's synced, and close the details to give the badges more room." RowEnd={SyncBadges} />;
}
