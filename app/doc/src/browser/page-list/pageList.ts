// The list of every page, beside the one that someone is on, or over it on a narrow screen. It scrolls
// by itself, so it starts with the link to that page halfway down, or as near as it goes, rather than
// out of view.
export class PageList {
  private readonly element: HTMLElement;

  constructor(element: HTMLElement) {
    this.element = element;
    this.showOpenPage();
    // On a narrow screen it's a popover, which can't scroll until it's open.
    element.addEventListener('toggle', this.showOpenPage);
  }

  private readonly showOpenPage = () => {
    const link = this.element.querySelector<HTMLElement>('[aria-current]');
    if (link) this.element.scrollTop = link.offsetTop - this.element.clientHeight / 2;
  };
}
