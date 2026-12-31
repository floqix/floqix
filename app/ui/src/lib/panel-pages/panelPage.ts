// What the panel beside the sidebar shows (see PanelPages, which has one of each): the chat
// of the session you're in, a page that one of the sidebar's rows opened in its place, a
// page the Tasks page opened in its own place, or a project's page, over any of those. Its
// name is how the page's sessionStorage keeps it through a reload (see KeptPage), and its
// title what the app calls it, for a project's page over it to say where it goes back to (see
// PanelName).
export abstract class PanelPage {
  abstract readonly name: string;
  abstract readonly title: string;

  // Whether it's the Tasks page or one it opened in its place, a task's page or the one New
  // task opens, for which the sidebar's Tasks row is selected.
  onTasks() {
    return false;
  }
}
