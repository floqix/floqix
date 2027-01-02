export class CopyButton {
    static SAID_FOR = 1600;
    button;
    label;
    timer;
    constructor(button) {
        this.button = button;
        this.label = button.textContent ?? '';
        button.addEventListener('click', this.copy);
    }
    copy = async () => {
        const code = this.button.closest('.code')?.querySelector('code');
        if (!code)
            return;
        try {
            await navigator.clipboard.writeText(code.textContent ?? '');
            this.say('Copied');
        }
        catch {
            getSelection()?.selectAllChildren(code);
            this.say('Selected');
        }
    };
    say(text) {
        this.button.textContent = text;
        clearTimeout(this.timer);
        this.timer = window.setTimeout(() => (this.button.textContent = this.label), CopyButton.SAID_FOR);
    }
}
