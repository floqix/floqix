// Why each of your skills and plugins that Floqix can't copy to a container or an SSH host can't be
// copied, by its ID (see CustomizationIds), in words for the app to show, such as "Its files come to
// more than 20 MB, the most Floqix copies."
export interface CopyProblems {
  [id: string]: string;
}
