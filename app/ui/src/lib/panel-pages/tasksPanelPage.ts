import { PanelPage } from './panelPage.ts';

// The Tasks page, which the sidebar's Tasks row opens.
export class TasksPanelPage extends PanelPage {
  readonly name = 'tasks';

  onTasks() {
    return true;
  }
}
