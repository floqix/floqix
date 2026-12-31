import { ProjectTab } from './projectTab.ts';

// Settings (ProjectSettingsTab): the project's name, its folder and the limit on its concurrent
// sessions.
export class SettingsProjectTab extends ProjectTab {
  readonly name = 'settings';
}
