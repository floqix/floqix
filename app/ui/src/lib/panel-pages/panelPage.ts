// What the panel beside the sidebar shows (see PanelPages, which has one of each): the chat
// of the session you're in, a page that one of the sidebar's rows opened in its place, or a
// page the Tasks page opened in its own place. Its name is how the page's sessionStorage
// keeps it through a reload (see KeptPage).
export abstract class PanelPage {
  abstract readonly name: string;

  // Whether it's the Tasks page or one it opened in its place, a task's page or the one New
  // task opens, for which the sidebar's Tasks row is selected.
  onTasks() {
    return false;
  }
}
