// What Floqix last wrote as a copy in a project's .floqix folder (see CopyRecords): its hash (see
// CopyHash), when that was, an ISO date (writtenAt), and the apps that have the copy there, by their
// IDs.
export interface CopyRecord {
  hash: string;
  writtenAt: string;
  apps: string[];
}
