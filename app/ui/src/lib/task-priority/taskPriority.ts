// How much a task matters, one of the values of its priority (see Task): Urgent, High,
// Medium, Low or No priority, each a class that extends this one. A task is saved and sent
// with its priority as text (text), which TaskPriorities turns into its class. Node runs it
// too, for the main process and the tests, and finds our files by their paths, with .ts.
export abstract class TaskPriority {
  // The text it's saved and sent as, such as urgent.
  abstract readonly text: string;
  // Its name, as the Tasks page and Claude's tools say it, such as Urgent.
  abstract readonly label: string;
}
