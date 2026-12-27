import { CustomizationTab } from './customizationTab';

// Skills, the tab the page opens on.
export class SkillsTab extends CustomizationTab {
  readonly value = 'skills';
  readonly line = "Skills you've found on your local machine, and those in your projects' own .claude/skills.";
  readonly searchLabel = 'Search skills';
}
