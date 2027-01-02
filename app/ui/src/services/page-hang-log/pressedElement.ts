// An element of the page that you pressed, as the hang log has it (see PageHangLog): by what kind
// of thing it is and the part of the page it's in, never by its name or its text, as those can be
// yours, such as a session's name.
export class PressedElement {
  // What can be pressed, and so says more than an icon or a piece of text in it.
  private static readonly CONTROL = 'button, a, input, textarea, select, summary, [role]';

  // The parts of the page, each before those that can hold it.
  private static readonly AREAS = [
    { name: 'menu', selector: '[role="menu"], [role="listbox"]' },
    { name: 'dialog', selector: '[role="dialog"], [role="alertdialog"]' },
    { name: 'side panel', selector: 'aside' },
    { name: 'chat', selector: '[data-chat]' },
    { name: 'page', selector: 'main' },
    { name: 'sidebar', selector: 'nav' },
    { name: 'title bar', selector: 'header' },
  ];

  // What target, which a press was on, is: the item whose row it's in, if any, as the row's
  // data-logged-as has it, a kind and an ID, such as 'session 349' (item); what the control that it's
  // part of is, by its role or its tag, such as 'button', or else the element itself (element); and
  // the part of the page that it's in, if any, such as 'sidebar' (area).
  static describe(target: Element) {
    const control = target.closest(PressedElement.CONTROL) ?? target;
    return {
      item: target.closest('[data-logged-as]')?.getAttribute('data-logged-as') ?? undefined,
      element: control.getAttribute('role') ?? control.localName,
      area: PressedElement.AREAS.find(({ selector }) => target.closest(selector))?.name,
    };
  }
}
