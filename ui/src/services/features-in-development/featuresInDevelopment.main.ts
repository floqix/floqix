// Runs in the main process (see the top of main.ts): whether this copy shows the features
// still being built, in Settings' In development tab (see featuresInDevelopment.ts), which
// the page asks through window.featuresInDevelopment (see preload.ts).
//
// As the user picked in a design review, only a developer's copy shows them: one whose
// page comes from Vite's dev server (--dev-server), as npm run dev and npm run canary
// start it. An installed copy doesn't, nor one started with npm start or by the e2e
// tests, which run the page as it's built, and every feature in development stays off in
// those. Started with --in-development, any copy shows them, such as to try a feature in
// an installed copy before it's released.
import { app } from 'electron';
import { Bridge } from '../../lib/bridge/bridge.main.ts';

export class FeaturesInDevelopment {
  // Whether this copy shows them (see above).
  private static readonly SHOWN = app.commandLine.hasSwitch('dev-server') || app.commandLine.hasSwitch('in-development');

  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('features-in-development:shown', () => FeaturesInDevelopment.SHOWN);
  }
}
