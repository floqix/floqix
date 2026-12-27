import { SettingsTab } from './settingsTab.ts';

// Project access (ProjectAccessTab): what you've let the sessions in a project read in another.
export class ProjectAccessSettingsTab extends SettingsTab {
  readonly name = 'project-access';
}
