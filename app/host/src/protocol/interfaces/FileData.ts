// A file of a skill's or a plugin's folder: its path in the folder, with a slash between its parts
// whatever the system (path), and what it holds, in base64 (data).
export interface FileData {
  path: string;
  data: string;
}
