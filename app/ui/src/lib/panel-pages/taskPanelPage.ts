import { PanelPage } from './panelPage.ts';

// A task's page, which the Tasks page opens in its place.
export class TaskPanelPage extends PanelPage {
  readonly name = 'task';

  onTasks() {
    return true;
  }
}
