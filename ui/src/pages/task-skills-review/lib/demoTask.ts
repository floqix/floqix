// The task every demo starts from, so that only the design differs: a name, and a
// description that names two skills floqix has, a typo of a third, a path and a /word
// that are neither.
export class DemoTask {
  static readonly NAME = 'Redesign the pricing page';

  static readonly DESCRIPTION =
    'Use /ui_ux_design to research three layouts first, then build the one I pick.\n' +
    'Follow /coding-style, and run /code-revew before you merge.\n' +
    'The staging address is in /etc/hosts, and the /health endpoint has to stay up.';
}
