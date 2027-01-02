import { ButtonKind } from './buttonKind';

// The app's filled buttons that the demos draw: a page's main action, such as New task, and a
// second one beside it (see PageButtons); a red one at that size; the blue one that allows what
// Claude asks (see PermissionButtons); a dialog's, such as Create project, and its Cancel (see
// Dialog); and the one that sends a message (see SendButton).
export class ButtonKinds {
  static readonly PAGE = new ButtonKind('h-7 rounded-md px-2.5 text-small text-primary-foreground [--button-color:var(--color-primary)]');
  static readonly PAGE_SECOND = new ButtonKind('h-7 rounded-md px-2.5 text-small text-on-light [--button-color:var(--color-secondary)]');
  static readonly PAGE_RED = new ButtonKind('h-7 rounded-md px-2.5 text-small text-on-dark [--button-color:var(--color-destructive)]');
  static readonly ALLOW = new ButtonKind('h-7 rounded-full px-2.5 text-small text-on-dark [--button-color:var(--color-accent-blue)]');
  static readonly DIALOG = new ButtonKind('h-8 rounded-md px-3 text-label text-primary-foreground [--button-color:var(--color-primary)]');
  static readonly CANCEL = new ButtonKind('h-8 rounded-md px-3 text-label text-on-light [--button-color:var(--color-secondary)]');
  static readonly SEND = new ButtonKind('size-7 rounded-full text-on-dark [--button-color:var(--color-primary)]');
}
