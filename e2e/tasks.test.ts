// The sidebar's Tasks section, under Projects, a place kept for tasks, tickets you write
// for Claude, which is only its heading for now (see TasksSection in
// ui/src/components/sidebar/components/). Tasks is a feature in development, off until
// it's turned on in Settings' In development tab, as a developer does, which a copy run as
// the tests run it shows only when it's started with --in-development (see
// FeaturesInDevelopment in ui/src/services/features-in-development/). So every other
// test's sidebar ends with Projects.
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

test("the sidebar shows Tasks, under Projects, once it's turned on in Settings' In development tab", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: ['--in-development'] });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });

  // When
  await app.click({ selector: '[role="switch"]', name: 'Tasks' });
  await app.click({ selector: '[data-tab-row]', name: /^Tab 1/ });
  await app.find({ selector: 'section', name: 'Tasks' });
  await app.waitUntilGone({ selector: 'button', name: 'In development' });

  // Then
  Screenshots.check({ 'tasks-turned-on': await app.screenshot() });
});
