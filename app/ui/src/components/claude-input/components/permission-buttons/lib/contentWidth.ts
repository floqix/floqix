// The width an element gives what's in it: its own width inside its padding, in px, as
// it's laid out now.
export class ContentWidth {
  static of(element: HTMLElement): number {
    const style = getComputedStyle(element);
    return element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  }
}
