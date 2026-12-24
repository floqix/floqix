import { SkillsListDemo } from '@/pages/skill-sync-review/components/skills-list-demo/SkillsListDemo';
import { SyncCount } from './components/SyncCount';

// Option A's demo: a summary at the end of each row.
export function CountDemo() {
  return <SkillsListDemo hint="Click write-tests to see where it failed and retry it, or any other skill to choose where it's synced. Edit explain-codebase to see it copied again." RowEnd={SyncCount} />;
}
