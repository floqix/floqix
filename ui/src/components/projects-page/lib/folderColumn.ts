// The classes of the Projects page's Folder column, which is as wide as the table has room for.
// A narrow table leaves it out, as the names matter most: where a name would have less than 8rem
// and go on two lines, which is below 636px beside the Host column (showsHosts), and below 476px
// without it. Its <col> then takes no width, and its header and its cells are invisible, which
// keeps what they hold from the keyboard and screen readers too. Tailwind only finds class names
// written out in full, so keep them whole.
export class FolderColumn {
  static col(showsHosts: boolean) {
    return showsHosts ? 'w-52 @max-2xl:w-44 @max-[39.75rem]:w-0' : 'w-52 @max-2xl:w-44 @max-[29.75rem]:w-0';
  }

  static cell(showsHosts: boolean) {
    return showsHosts ? '@max-[39.75rem]:invisible' : '@max-[29.75rem]:invisible';
  }
}
