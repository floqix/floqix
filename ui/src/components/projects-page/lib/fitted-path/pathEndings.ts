// What a folder's path can be shortened to, from its start, as its end is what tells one
// project's folder from another's: all of it, then what's left from each folder on, after an
// ellipsis, such as …\code\web-shop, down to its last folder alone, …\web-shop. It takes
// Windows' paths and Linux's alike, as a project's folder may be on a host.
export class PathEndings {
  // The longest of path's endings that fits (fits), or its last folder when not even that does.
  static longest(path: string, fits: (ending: string) => boolean) {
    const endings = PathEndings.of(path);
    return endings.find(fits) ?? endings[endings.length - 1];
  }

  // Every ending of path, the longest first. A separator at either end of it starts none.
  private static of(path: string) {
    const separators = [...path.matchAll(/[\\/]/g)].map(({ index }) => index);
    return [path, ...separators.filter((index) => index > 0 && index < path.length - 1).map((index) => `…${path.slice(index)}`)];
  }
}
