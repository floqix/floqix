// The files of a plugin of the app's that claude starts with, the text of each by its path in the
// plugin's folder, with a slash between its parts, as the app sends them in JSON (see start in
// Requests).
export interface PluginFiles {
  [path: string]: string;
}
