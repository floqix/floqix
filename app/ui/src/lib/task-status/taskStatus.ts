// Where a task stands, one of the values of its status (see Task): No status, To do, In
// progress, Blocked, User input, Review or Done, each a class that extends this one. A task
// is saved and sent with its status as text (text), which TaskStatuses turns into its
// class. Node runs it too, for the main process and the tests, and finds our files by their
// paths, with .ts.
export abstract class TaskStatus {
  // The text it's saved and sent as, such as todo.
  abstract readonly text: string;
  // Its name, as the Tasks page and Claude's tools say it, such as To do.
  abstract readonly label: string;
}
