// The links to a page's sections, beside it, of which the one that someone is reading is marked as
// they scroll.
export class SectionLinks {
  // How far down the window a section's heading has come when it counts as read, as part of its height.
  private static readonly READ_AT = 0.3;

  private readonly links: HTMLAnchorElement[];

  constructor(element: HTMLElement) {
    this.links = [...element.querySelectorAll('a')];
    addEventListener('scroll', this.mark, { passive: true });
    addEventListener('resize', this.mark);
    this.mark();
  }

  private readonly mark = () => {
    const reading = this.reading();
    for (const link of this.links) {
      if (link === reading) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  // The last section whose heading has passed that line. Before any has, it's the first, and at the
  // page's end, where the last ones may be too short to reach it, the last of all.
  private reading() {
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    if (atEnd) return this.links.at(-1);
    return this.links.findLast(SectionLinks.isRead) ?? this.links[0];
  }

  private static isRead(link: HTMLAnchorElement) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return heading !== null && heading.getBoundingClientRect().top <= innerHeight * SectionLinks.READ_AT;
  }
}
