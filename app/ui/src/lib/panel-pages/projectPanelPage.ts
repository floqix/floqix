import { PanelPage } from './panelPage.ts';

// A project's page, which New project opens once it has created the project, and Project settings, in
// a project's menu, over whatever the panel shows.
export class ProjectPanelPage extends PanelPage {
  readonly name = 'project';
  readonly title = 'Project';
}
