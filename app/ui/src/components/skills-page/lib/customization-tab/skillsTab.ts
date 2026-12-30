import { CustomizationTab } from './customizationTab';

// Skills, the skills you've added, and the tab the page opens on.
export class SkillsTab extends CustomizationTab {
  readonly value = 'skills';
  readonly line = "Skills you've added from your local machine.";
  readonly searchLabel = 'Search skills';
}
