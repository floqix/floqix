// The session whose Claude created a task (see createdBy in Task): its tab's ID (tabId), and
// the title it had then (title), to name it by once you've deleted it.
export interface TaskCreator {
  tabId: number;
  title: string;
}
