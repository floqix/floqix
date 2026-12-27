import type { App } from '../../lib/app/app.ts';
import type { Target } from '../../lib/app/interfaces/Target.ts';

// A text field on the app's page, as you fill it in.
export class TextField {
  private readonly app: App;
  private readonly field: Target;

  // The one that field points at in app.
  constructor(app: App, field: Target) {
    this.app = app;
    this.field = field;
  }

  // Types text into it, in place of what it holds.
  async fill(text: string) {
    await this.app.click(this.field);
    await this.app.press('a', { ctrl: true });
    await this.app.type(text);
  }
}
