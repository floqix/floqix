export class ThemeSwitch {
    static KEY = 'docs-theme';
    system = matchMedia('(prefers-color-scheme: dark)');
    buttons;
    constructor(buttons) {
        this.buttons = buttons;
        for (const button of buttons)
            button.addEventListener('click', this.toggle);
        this.system.addEventListener('change', this.show);
        this.show();
    }
    isDark() {
        const chosen = document.documentElement.dataset.theme;
        return chosen ? chosen === 'dark' : this.system.matches;
    }
    toggle = () => {
        const dark = !this.isDark();
        const theme = dark ? 'dark' : 'light';
        const chosen = dark === this.system.matches ? '' : theme;
        document.documentElement.dataset.theme = chosen;
        this.show();
        ThemeSwitch.keep(chosen);
    };
    static keep(theme) {
        try {
            if (theme)
                localStorage.setItem(ThemeSwitch.KEY, theme);
            else
                localStorage.removeItem(ThemeSwitch.KEY);
        }
        catch {
        }
    }
    show = () => {
        for (const button of this.buttons)
            button.setAttribute('aria-pressed', String(this.isDark()));
    };
}
