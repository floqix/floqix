# hang-log

The log of each time the app hung, kept on disk, so that a later session can say how long it took, what was clicked and what the time went on. The user asked for it after a hang on 28 December 2026 that nothing on disk could explain. It has an entry for each click or key that took the page 200 ms or more to show, for each other frame that would have kept one waiting as long, and for each time the main process did one thing for as long and nothing else.

`HangLog` publishes each entry as an event on the app's event bus (see "The app's event bus" in `src/lib/CLAUDE.md`). Nothing subscribes to them: the bus's store keeps them over restarts, and the Performance page's Events tab lists them. The page's hangs come from `PagePerformance`, which finds them in what the browser reports (`PageHangs`), through `PageHangLog` (`src/services/page-hang-log/`), which adds what only the app knows: what you pressed, what the panel beside the sidebar showed, and how much there was in its chat.

- As the user asked, an entry has no name, no text of a message and no file's path. What you clicked is a kind and an ID, such as `session 349`, which the row that it's in has in its `data-logged-as`, so give one to each new kind of row that stands for something with an ID. A key that types a character is only `character`.
- Nothing deletes old events yet, as the user wants to work that out themselves, so the log limits itself (`HangLimit`): it takes ten hangs of a kind within ten minutes, and after those only one at least twice as long as each of them. A `PageHangEvent` is about 1 KB, and the others are less.
- It leaves out a hang during which the system slept, and one of the main process that used hardly any CPU time while the app was in the background, where macOS has an idle app's timers run late by itself (App Nap). An app started with `--no-hang-log` logs nothing, as in most end-to-end tests, whose lists of events a busy machine would otherwise add to.
- The page reports a hang once it's over. One that never ends leaves only a `PageUnresponsiveEvent`, and a page that crashes or is ended, a `RendererProcessGoneEvent`.

## Reading an entry

The Events tab shows an entry's metadata. So does this, whether the app runs or not, for the entries among its latest thousand events, here from the data folder on Windows:

```sh
node -e '
const { DatabaseSync } = require("node:sqlite");
const database = new DatabaseSync(process.argv[1], { readOnly: true });
for (const { type, metadata } of database.prepare("SELECT type, metadata FROM events ORDER BY received_at DESC LIMIT 1000").all()) {
  if (/Hang|esponsive|Gone/.test(type)) console.log(type, metadata);
}
' "$APPDATA/floqix/bus-events.db"
```

This is a click on a session in which Claude's turn under way had 1,933 steps of subagents:

```json
{
  "kind": "click", "startedAt": "2027-01-02T18:22:38.524Z", "ms": 1576,
  "inputDelay": 0.5, "processingDuration": 1316, "presentationDelay": 259.5, "others": 0,
  "press": {
    "msBefore": 0, "item": "session 1", "element": "button", "area": "sidebar",
    "shown": { "page": "chat", "tabId": 2, "chat": { "messages": 0, "steps": 0, "subagentSteps": 0 } }
  },
  "shown": { "page": "chat", "tabId": 1, "chat": { "messages": 1, "steps": 0, "subagentSteps": 0, "turn": { "steps": 8, "subagentSteps": 1933 } } },
  "elements": 20148,
  "frames": [
    {
      "msAfter": -0.8, "ms": 1529.6, "blocking": 1456.8, "drawing": 71.8,
      "scripts": [{ "invoker": "DIV#root.onclick", "fn": "N0", "file": "index-Oq58KCCL.js", "position": 209258, "ms": 1314, "forcedLayout": 1000.1 }]
    }
  ],
  "mainProcess": { "longestDelay": 3.2, "busiestChannel": "claude:settings", "busiestChannelMs": 20.2 },
  "systemCpu": 34.6, "appVersion": "0.1.0", "uptime": 19.6
}
```

Times are in ms, but for `startedAt`, a date and time in UTC, and `uptime`, in seconds. What isn't known is left out. A `PageHangEvent` has:

- `kind`: `click`, `key`, or `frame`, for a frame that none waited for.
- `inputDelay`, `processingDuration` and `presentationDelay`: how long the click or the key waited for the page to take it, how long the page's code for it ran, and how long the page then took to draw. `others` is how many more slow clicks and keys waited for the same frames.
- `press`: the last click or key before it, which for a `click` or a `key` is that one, with what it was on, and what the panel showed then. `shown` is what the panel showed after.
- `chat`, in `shown`: what there was in the session's chat, its messages, and the steps in them, Claude's own and its subagents'. `turn` has those of the turn under way, and is there only while Claude works.
- `elements`: the page's DOM elements, in its hidden chats too.
- `frames`: its long animation frames, the ten longest, and how long after the hang's start each began, below 0 when it was under way already. `drawing` is its style, layout and paint, and `scripts` are the ten longest runs of code in it. `forcedLayout` is the style and layout that the code itself had the browser do, such as by measuring an element.
- `mainProcess`: the main process's longest event loop delay meanwhile, which a timer that comes every 100 ms finds, so it can miss a shorter one, and the IPC channel whose messages kept it busy longest. Each click and key comes to the page through the main process. So one that waited there has a long `inputDelay` with no frame, a `longestDelay` about as long, and a `MainProcessHangEvent` beside it.

Each hang, of the page or the main process, ends with how busy the system was, in percent of all of its cores (`systemCpu`), the app's version, how long the app had been running (`uptime`, a few seconds for a hang as it starts), and how many hangs the log had left out since the entry before (`leftOut`). The other events:

- `MainProcessHangEvent`: `ms` is how late that timer ran, so the hang can have begun up to 100 ms before `startedAt`. With a `cpuMs` close to it, the main process's own code ran all that time. With much less, it waited, such as for a disk.
- `PageUnresponsiveEvent`: a click or a key has waited for the page for some 15 seconds, or more. Chromium says so, though never while DevTools is attached. `PageResponsiveEvent` says how long after that the page responded again, and the hang's own `PageHangEvent` follows.
- `RendererProcessGoneEvent`: why the page's process went, such as `crashed`, `oom` or `killed`, and its exit code.

## Which code it was

`fn` is the function that the browser called, and for a click or a key, that's React's own listener on the root, whatever the app does in it. The bundle is minified, so its source map, which `npm run build` puts beside it in `dist/`, says which file and line `position` is in. The bundle's name has a hash of its content, and a position fits only the bundle of the same name. An installed app has no map, so build its version again, from the tag that `appVersion` names. A copy run from source says 0.1.0, so look for the commit that it ran, such as in `git reflog`. Building a commit again gives the bundle the same name. Then, in `app/ui/`:

```sh
node -e '
const { SourceMap } = require("node:module"), fs = require("node:fs");
const [file, position] = process.argv.slice(1);
const before = fs.readFileSync(file, "utf8").slice(0, position).split("\n");
const { originalSource, originalLine } = new SourceMap(JSON.parse(fs.readFileSync(`${file}.map`, "utf8"))).findEntry(before.length - 1, before.at(-1).length);
console.log(`${originalSource}:${originalLine + 1}`);
' dist/assets/index-Oq58KCCL.js 209258
```

To find the component, take a CPU profile of the same click in a hidden copy of the app with as much in its chat, which `shown` and `elements` say, over DevTools (`Profiler.start` and `Profiler.stop`).

React's Profilers name a component, but report nothing in a built app. React's profiling build (`react-dom/profiling`) would have them report there too, but the app doesn't use it: in a hidden copy, it took the page's main thread 4.8 ms for each key typed rather than 1.4, 26 ms to go to another small session rather than 15, and a fifth longer over the click above. It times only what React renders, too, which was some 40 ms of that click: most of the rest went on effects that measure what they have drawn. The log itself made none of these slower.
