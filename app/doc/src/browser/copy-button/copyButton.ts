// The button over a block of commands that copies them, and says so for a moment.
export class CopyButton {
  // How long it says that it copied them, in milliseconds.
  private static readonly SAID_FOR = 1600;

  private readonly button: HTMLButtonElement;
  private readonly label: string;
  private timer?: number;

  constructor(button: HTMLButtonElement) {
    this.button = button;
    this.label = button.textContent ?? '';
    button.addEventListener('click', this.copy);
  }

  private readonly copy = async () => {
    const code = this.button.closest('.code')?.querySelector('code');
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      this.say('Copied');
    } catch {
      // The browser doesn't let the page copy, so what's left to do is the last step by hand.
      getSelection()?.selectAllChildren(code);
      this.say('Selected');
    }
  };

  private say(text: string) {
    this.button.textContent = text;
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => (this.button.textContent = this.label), CopyButton.SAID_FOR);
  }
}
