// How the page is laid out, which every test's screenshot is checked for as well as how it
// looks, at the test's own size and in the narrowest window the app has: that nothing is cut
// off, squeezed until it can't be read, or drawn over something else (see PageLayout and
// Screenshots.check).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';

const TIMEOUT = 300_000;

// Parts that have room in the window the tests have, and too little in the narrowest one: a
// row whose left end has no way to narrow, an image wider than what it's in, a name, a
// button whose label wraps, a paragraph, and another such row, which has to be scrolled to.
const CROWDED = `
  <section style="position: fixed; z-index: 100; top: 100px; left: 10vw; width: 60vw; padding: 20px 0; background: white; font-size: 14px; line-height: 20px">
    <div style="display: flex">
      <div style="display: flex; flex: 1; min-width: 0"><span style="flex: none">Everything at the left end of the row</span></div>
      <span style="flex: none">Everything at its right end</span>
    </div>
    <div style="overflow: hidden"><img alt="A wide image" style="max-width: none; width: 430px; height: 20px"></div>
    <div style="overflow: hidden; width: 3.5vw; text-overflow: ellipsis; white-space: nowrap">A long name</div>
    <button style="width: 11vw; height: 20px; text-align: left">Create task</button>
    <p style="width: calc(60vw - 340px)">A paragraph beside something that takes the room</p>
    <div style="height: 20px; overflow-y: auto">
      <div style="height: 40px">A list that scrolls</div>
      <div style="display: flex">
        <div style="display: flex; flex: 1; min-width: 0"><span style="flex: none">Everything at the left end, further down</span></div>
        <span style="flex: none">Everything at its right end</span>
      </div>
    </div>
  </section>`;

test('a screenshot also says what is laid out wrong, in the narrowest window too', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.until('the crowded parts to be on the page', `document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(CROWDED)}) ?? true`);

  // When
  const { problems, narrowest } = await app.screenshot();

  // Then
  const expected = {
    problems: [],
    narrowest: [
      'img "A wide image" is cut off at the side, with 46px of it out of sight',
      'the text "A long name" is truncated to 22px',
      'the text "Create task" goes 19px past its edges',
      'the text "A paragraph beside something that takes the room" is squeezed into 8 lines',
      'the text "Everything at its right end" is drawn over the text "Everything at the left end of the row"',
      'the text "Everything at its right end" is drawn over the text "Everything at the left end, further down"',
    ],
  };
  assert.deepEqual({ problems, narrowest: narrowest?.problems }, expected);
});
