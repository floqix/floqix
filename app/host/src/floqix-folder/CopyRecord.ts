// What Floqix last wrote as a copy in a project's .floqix folder (see CopyRecords): its hash (see
// CopyHash), when that was, an ISO date (writtenAt), and the apps that have the copy there, by their
// IDs, which one that version 1.11.0 wrote leaves out.
export interface CopyRecord {
  hash: string;
  writtenAt: string;
  apps?: string[];
}
