// That the sessions in one project may read what was said in those in another, as you've
// allowed (see RequestAccessTool in src/lib/app-mcp-server/), until you revoke it in Settings
// (see ProjectAccessTab): the project whose sessions may read, by its ID (readerId), and the
// one they may read (projectId), each null for the sessions in no project. It goes one way.
export interface ProjectAccess {
  readerId: number | null;
  projectId: number | null;
}
