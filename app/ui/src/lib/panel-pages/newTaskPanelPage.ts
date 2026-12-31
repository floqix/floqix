import { PanelPage } from './panelPage.ts';

// The page New task opens, on the Tasks page, to write a task on.
export class NewTaskPanelPage extends PanelPage {
  readonly name = 'new-task';
  readonly title = 'New task';

  onTasks() {
    return true;
  }
}
