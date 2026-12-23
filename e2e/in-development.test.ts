// Settings' In development tab, which every copy of the app has: the features merged before
// they're finished, each off until you turn it on (see
// ui/src/components/settings-page/components/in-development-tab/). What turning each one
// on does is tested with the feature: containers in hosts.test.ts, and tasks in
// tasks.test.ts.
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

test("Settings' In development tab lists the features still being built, each one off", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Settings' });

  // When
  await app.click({ selector: 'button', name: 'In development' });
  await app.find({ selector: 'section', name: 'In development' });

  // Then
  Screenshots.check({ 'in-development': await app.screenshot() });
});
