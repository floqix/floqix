// The switch between the light and the dark theme, which a page has in its header, and on a narrow
// screen in its list of pages. The theme follows the system until someone chooses the other one, and
// again once they choose the system's. The page's head applies the choice before the page is drawn.
export class ThemeSwitch {
  // Where the choice is kept, which the script in the page's head reads too (see PageLayout).
  private static readonly KEY = 'docs-theme';

  private readonly system = matchMedia('(prefers-color-scheme: dark)');
  private readonly buttons: HTMLButtonElement[];

  constructor(buttons: HTMLButtonElement[]) {
    this.buttons = buttons;
    for (const button of buttons) button.addEventListener('click', this.toggle);
    this.system.addEventListener('change', this.show);
    this.show();
  }

  private isDark() {
    const chosen = document.documentElement.dataset.theme;
    return chosen ? chosen === 'dark' : this.system.matches;
  }

  private readonly toggle = () => {
    const dark = !this.isDark();
    const theme = dark ? 'dark' : 'light';
    if (dark === this.system.matches) {
      document.documentElement.dataset.theme = '';
      localStorage.removeItem(ThemeSwitch.KEY);
    } else {
      document.documentElement.dataset.theme = theme;
      localStorage.setItem(ThemeSwitch.KEY, theme);
    }
    this.show();
  };

  private readonly show = () => {
    for (const button of this.buttons) button.setAttribute('aria-pressed', String(this.isDark()));
  };
}
