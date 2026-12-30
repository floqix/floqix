import type { Monitor } from '@mynaui/icons-react';

// Where a demo's project can be, the local machine, a container or an SSH host, with what New
// project says of it now: its name, the line under it (note), its icon, the title and description
// of the dialog for a project there, and for the Folder field, where a folder there starts
// (folders), an example of one, and its hint. offline is whether the app can't reach it now.
export interface DemoHost {
  name: string;
  note: string;
  Icon: typeof Monitor;
  title: string;
  description: string;
  folders: string;
  folderExample: string;
  folderHint: string;
  local?: boolean;
  offline?: boolean;
}
