// The session whose Claude created a task, or changed what it says (see createdBy and
// changedBy in Task): its tab's ID (tabId), and the title it had then (title), to name it by
// once you've deleted it.
export interface TaskAuthor {
  tabId: number;
  title: string;
}
