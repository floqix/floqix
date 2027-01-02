// Takes the documentation's pictures of the app again, into images/, each in its scene (see
// Scene): all of them, or those of the scenes named, such as npm run pictures -- tasks queue. It
// starts the app that's built in app/ui/, as the end-to-end tests do (see "Running them" in
// e2e/CLAUDE.md).
import { Scenes } from './scenes/scenes.ts';

for (const scene of Scenes.of(process.argv.slice(2))) {
  if (scene.canPlay()) await scene.take();
  console.log(scene.canPlay() ? `Took the pictures of ${scene.name}.` : `Left out those of ${scene.name}, which can't be played on this system.`);
}
