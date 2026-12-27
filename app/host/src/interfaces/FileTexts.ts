// The text of each of a folder's files, by its path in the folder, with a slash between its
// parts whatever the system, such as the files of the app's plugin that claude starts with
// (see RequestParams.filesIfAny).
export interface FileTexts {
  [path: string]: string;
}
