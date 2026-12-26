// The file of a preview Claude made, as the side panel names it (see PreviewCard and
// PreviewView): from the chat's folder when it's in it, as Claude names files in the
// chat, and by its name alone where the preview has no title. A path is taken as Linux,
// macOS and Windows write one, whatever the system the app runs on, as a chat on a host
// may work on one that runs another.
export class PreviewFiles {
  // A path's separators: / and, as Windows writes them, \.
  private static readonly SEPARATOR = /[\\/]/;

  // file, an absolute path, from folder, the chat's, when it's in it, such as
  // mockups/pricing.html for /home/me/project/mockups/pricing.html in /home/me/project;
  // else the absolute path, as for a chat in no project (folder undefined).
  static fromFolder(file: string, folder: string | undefined) {
    if (!folder) return file;
    const base = folder.replace(/[\\/]+$/, '');
    const rest = file.slice(base.length + 1);
    const inFolder = file.startsWith(base) && PreviewFiles.SEPARATOR.test(file.charAt(base.length)) && rest.length > 0;
    return inFolder ? rest : file;
  }

  // The name of file, the last part of its path, such as pricing.html for
  // /home/me/project/mockups/pricing.html.
  static nameOf(file: string) {
    return file.split(PreviewFiles.SEPARATOR).at(-1) || file;
  }
}
