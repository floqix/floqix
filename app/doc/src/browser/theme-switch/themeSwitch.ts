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
    const chosen = dark === this.system.matches ? '' : theme;
    document.documentElement.dataset.theme = chosen;
    this.show();
    ThemeSwitch.keep(chosen);
  };

  // Keeps the theme for the other pages and the next visit. An empty one follows the system, so the
  // one that was kept goes.
  private static keep(theme: string) {
    try {
      if (theme) localStorage.setItem(ThemeSwitch.KEY, theme);
      else localStorage.removeItem(ThemeSwitch.KEY);
    } catch {
      // The browser keeps nothing for websites, so the choice holds for this page alone.
    }
  }

  private readonly show = () => {
    for (const button of this.buttons) button.setAttribute('aria-pressed', String(this.isDark()));
  };
}
