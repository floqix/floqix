import type { MouseEvent } from 'react';
import { defaultUrlTransform } from '@pierre/words/react';

// The links to files and folders in Claude's replies, which Words draws (see
// ReplyMarkdown).
export class ReplyFileLinks {
  // A link to a file or folder that Words would drop, as it drops a link whose target
  // starts like a scheme other than a web or mail one: a Windows path, such as
  // C:\notes.txt, a file: URL, or a file's name and a line, such as notes.ts:12.
  private static readonly DROPPED = /^(?:[a-z]:|file:|[^:/?#]+\.[^:/?#]+:\d)/iu;

  // Keeps a link to a file or folder that Words would drop (see DROPPED) as a relative
  // link, behind ./, which Words lets through. Opening it takes the ./ off again (see
  // fileLinks.main.ts). Words checks every other link and image as it would without this.
  static keep(url: string, key: 'href' | 'src') {
    return key === 'href' && !defaultUrlTransform(url) && ReplyFileLinks.DROPPED.test(url) ? `./${url}` : url;
  }

  // The file or folder a click (event) on a link in a reply goes to, as the reply wrote it,
  // when it's a left or middle click on a link to one; undefined for any other click.
  static clicked(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 && event.button !== 1) return undefined;
    if (!(event.target instanceof Element)) return undefined;
    const href = event.target.closest('a[href]')?.getAttribute('href');
    return typeof href === 'string' && ReplyFileLinks.isToFile(href) ? href : undefined;
  }

  // Whether a link's target, as the reply wrote it, is a file or folder: not a URL, which
  // starts with its scheme, such as https: or mailto:, and not a place in the reply itself,
  // such as a footnote (#...).
  private static isToFile(href: string) {
    return !href.startsWith('#') && !/^[a-z][a-z\d+.-]+:/iu.test(href);
  }
}
