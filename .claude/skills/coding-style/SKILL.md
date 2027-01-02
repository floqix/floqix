---
name: coding-style
description: How code in this repository is written. Covers abstraction, with the code for each unit of work in one folder behind one public class, and what any project could have, such as talking to another process, kept apart from the app's business logic; how to choose the classes, each a thing that people can point at, such as an SSH host, never a protocol such as SSH or an activity such as setting a host up, and how the files in each folder show whether they're right; classes rather than loose functions, one responsibility for each file and class, a class of its own for keeping many of one kind apart from the class that does the work for one, handlers with isMatch and handle rather than a chain of cases, objects made from classes rather than handed back as object literals of functions, methods that say what they're for and leave how it's done to classes named for it, counters kept in objects rather than stepped by hand, the TypeScript we use and avoid, how to choose names that say what a thing is, how files and folders are named, a class's own folder for the classes only it uses, a mock and the real thing behind one base class, with a provider that says which of them everything else gets, how tests are written (given, when and then, with one assertion each), and how the app's React components take props, handle events and write their classes. Use this skill whenever you are about to write, change, refactor or review code or tests anywhere in the repository, even a one-line fix, or to name or rename anything in it, and even when the user doesn't mention style.
---

# Coding style

These are the guidelines for how code in this repository is written. Follow them in all code you write or change, and when you review code, point out where it breaks them. Each section says what it covers. Paths are from the repository's root.

As the user asked, whenever you add a guideline here or change one, sweep the whole repository for it too: find every place in the code and its tests that the new guideline breaks, in the app, the host server, the documentation's program, the end-to-end tests and the website alike, and bring each into line, so no code is left from before it. First merge the change to this file on its own, so that sessions working at the same time follow it and add no more code that breaks it, then sweep in a pull request of your own, or in several when there's a lot, each merged as the workflow in the root `CLAUDE.md` says. Don't write a guideline that leaves old code as it is until someone next changes it.

The app (`app/ui/`), the host server (`app/host/`), the documentation's program (`app/doc/`) and the end-to-end tests (`e2e/`) are TypeScript, and "Abstraction", "Choosing classes", "Classes", "One responsibility", "Many of one kind", "Handlers", "A class's folder", "Mocks", "Object literals", "What a method is for", "Counters", "TypeScript", "Choosing names", "Naming files and folders" and "Tests" hold for all four. The website (`site/`) is plain JavaScript with no build step (see `site/CLAUDE.md`), so of these only "Choosing names" covers it.

## Abstraction

As the user asked, code that serves one unit of work, such as billing or talking to a host, goes in one folder behind one public class, and nothing outside the folder uses anything else in it. Then whoever works on something else never has to read what's in there. Behind a `Billing` class with `authorize()`, `pay()`, `refund()` and `cancel()` there may be thousands of lines, yet someone changing how tasks are created knows from the folder's name that none of them matter to that change, and someone who takes a payment reads four methods. Without the class, any file in there could be one that a change has to touch, so they'd all have to be read to find out.

Always put this first, when you write code and when you refactor it: which unit of work is this, and what does everyone else need of it? An abstraction is worth as much as its public class lets a reader skip. The app's units of work that several parts of it use, each with its class, are listed in `app/ui/src/lib/CLAUDE.md`. What this section rests on, from Parnas's modules to Ousterhout's deep classes, is in [sources.md](sources.md).

### Business logic, and what any project has

Business logic is what Floqix itself is about: showing the page of an artifact, sending a prompt to Claude's session, starting a task when its turn comes. How that gets to another process and the answer back, with its JSON, IDs, timeouts and reconnects, isn't: any project whose processes talk to each other needs the same, as others need billing. So ask of a piece of code whether another project could use it much as it is. When it could, it isn't part of the business logic around it: it goes in a folder of its own behind a public class, and knows nothing of what Floqix uses it for.

To show the page of a preview made on a host, the app once had this among the code of the side panel's list, so whoever worked on the list had to know about requests, and what an outdated host server answers to one:

```ts
try {
  return await connection.request('previewPage', { file });
} catch (error) {
  return { unavailable: HostServerConnection.lacksMethod(error) ? 'outdated' : 'offline' };
}
```

Now the list says what it wants, and all of that is behind `HostClients`, in `app/ui/src/lib/host-clients/`:

```ts
const page = await HostClients.of(hostId)?.previewPage(file);
```

- What any project could have is, among others: processes that send each other requests, and the format of what they send; reaching a machine over SSH or through Docker; the protocol of a program or an API, such as claude's; reading and writing a file format; installing updates; and logging, retrying, queueing and measuring.
- Dependencies go one way. The business logic calls the public class, and what's behind it never imports the business logic: what it needs from there comes through a method's parameters, or a listener it's given.

### The public class

- First write the line that the business logic should read as, then the class that makes it work: `host.previewPage(file)`, `claude.sendMessage(id, content)`.
- Name each method for what the caller wants, never for how it's done. `request('previewPage', { file })` hides little, as every caller still has to know the protocol: a message's name, its fields, and what comes back.
- Hide what's hard, and what's likely to change: a protocol, a file's format, which program does it and with which options, how long to wait, and when to try again. When one of those changes, only this folder should.
- Take and give the app's own types, and say what went wrong in the caller's terms: that the host server is too old to fork a session, not that it has no such method.
- Keep it small, with a lot behind it. Everyone who uses the class has to learn each public method, parameter and error, so what only the folder itself needs isn't public.
- Don't hide what the caller has to act on. A call to another machine takes time and can fail, however well it's wrapped, so that shows in what it gives: a promise, a `status()`, or `{ unavailable: 'offline' }`.

### Its folder

- The folder is named after the public class, and holds everything that serves it (see "A class's folder"). Files outside import only that class, and with `import type`, the types that its methods take and give. An error that its methods throw is one of those types too, and a caller that has to tell it from others, with `instanceof`, imports its class, as `Worktrees` does `GitError`. TypeScript doesn't check any of this, so check it yourself.
- When something outside needs more, give the public class a method for what it wants to do, rather than import a class from behind it.
- A test in the folder tests what's inside. One outside gets the public class ready-made, from a helper or a mock in the folder, rather than putting it together from its parts.
- Inside, do the same again, with each layer hiding one decision from the one above. `HostClient`, which `HostClients` has one of for each host, knows what the app asks of a host; `HostConnection`, under it, keeps the connection going; `HostServerConnection` makes lines of JSON of requests; and `LocalContainer` and `SshClient`, under that, know how Docker and ssh join the app to a host server.

### Where one is missing

- Several files of one folder are imported from outside it.
- The same protocol, format or command is written out in several folders.
- Loose files in one folder share a word in their names, as `hostInputs`, `hostProcessNames` and `hostHealths` once did in `app/ui/src/lib/`.
- A test has to put several objects together to get the one it's about, as the tests of forks on a host once took six classes to connect to one.
- A component makes several objects and hands each what it needs of the others, as the conversation did with the six that scroll it, now behind `ConversationScroll`.
- Code about one thing has another's words in it, such as `stdin` or `JSON.parse` in the code of a chat.
- A detail of one thing is among the files of something larger, as `sshPidFile.ts` once was at the top of the host server (see "Checking the folders").

### Where not to add one

- A class whose methods only hand their calls on hides nothing, and is one more to read. A layer earns its place by knowing something that the one above it no longer has to (see "What a method is for").
- Code that only looks alike stays apart. Once what two callers share needs an option for each of them, put it back in both: "prefer duplication over the wrong abstraction", as Metz says.
- What has to be read together stays together (see "One responsibility"). Many small classes that are all public leave as much to learn as before, so count how few of them the rest of the code uses, not how short they are.
- Abstract what the code does now, not what it might do one day.

## Choosing classes

As the user asked, a class is a thing: something that people who know the subject, and have never seen this code, would point at and name, such as an SSH host, an SSH server, an SSH connection or a PID file. What's done to a thing is a method of its class. So find the things before you write a class, as the rest follows from them: what's private, what goes in which folder, and what a reader can skip.

The host server once had two classes that weren't things. `Ssh` was named for a protocol, and nobody can point at "an SSH": there are SSH hosts, SSH clients, SSH servers and the connections between them, and what that class ran was an SSH server. `SshHostSetup` was an activity, while what it set up, the SSH host, had no class. So what there was to know of an SSH host was spread over the two, and as both read the PID file of its SSH server, that file's class went where both could reach it. `SshPidFile` is a good class, as a PID file is a thing, but it's a detail of one SSH server, and there it was at the top of the whole program:

```
app/host/src/
  main.ts
  sshPidFile.ts          SshPidFile, which the two below use
  command-handlers/
    ssh.ts               Ssh, which runs the SSH server
  host-server-setup/
    ssh-host/
      sshHostSetup.ts    SshHostSetup, which sets an SSH host up
```

Now there's a class for each thing. `SshHost` asks its `SshServer` whether it's listening, and how the server can tell is nobody else's business:

```
app/host/src/
  main.ts
  host/
    host.ts              Host, with setUp()
    ssh-host/
      sshHost.ts         SshHost, which extends Host
  ssh-server/
    sshServer.ts         SshServer, with start(), stop() and isListening()
    sshPidFile.ts        SshPidFile, which only SshServer uses
```

What this section rests on, from Meyer's advice on finding the classes to Riel's heuristics, is in [sources.md](sources.md).

### Finding the things

- Say what the code does to someone who knows SSH, Docker or Git but not Floqix, in the glossary's words (see the `user_facing_language` skill): "it sets an SSH host up, by having the host server run there and authorizing the app's key on its SSH server". What you can point at in that sentence is a class, and what's done to it is a method: `host.setUp()`, `sshServer.authorize(key)`.
- To check a name, put "an" before it, and ask what someone would point at. There's an SSH host and an SSH server, but no such thing as an SSH, and an SSH host setup is something you do.
- Give a thing what's done to it, even where it couldn't do that by itself. No host sets itself up, but `host.setUp()` is where a reader looks for how one is set up, and what that takes stays with the rest of what there is to know of a host.
- What there is to know of a thing is known in its class alone: which program runs it, where its files are, and what they mean. When two classes have to know the same, such as that the server listens while its PID file is there, they're halves of one thing, or the one it belongs to lacks a method, such as `isListening()`.

### What isn't a thing

- A protocol, a technology or a format, such as SSH, HTTP or JSON. Say which part of it the class is: the host, the client, the server, the connection, the message or the file. A program is a thing, such as Docker or Git, and so is a file of a format, such as a PNG.
- An activity, even when its name is a noun, such as `…Setup`, `…Update`, `…Removal`, `…Lookup` or `…Check`. Ask what it's done to, and make it a method of that. One run of an activity can be a thing, when it lasts a while and other code asks how far it is, or stops it, such as a download or a recording.
- A step in time, such as `startup/` for what a program does as it starts. What's done then is done to several things, and goes with each of them.

### When it's too much for one class

- What's done to a thing can be so complex that its class would be about little else. Only then does it go in a service class, which is a thing too, named for what does the work: `SshHostInitiator`, not `SshHostSetup`. It goes in the folder of the thing's class, and only that class uses it, so everyone else still calls `host.setUp()`. When most of the work is in service classes, the things are left as data, and what there is to know of each is spread out again.
- Some things are only code's own, such as a handler with its input and output, a mock with its provider and its feeder, or the class that keeps many of one kind. The sections below say when to write one.

### Checking the folders

- As the user asked, look at which files are in each folder, as that shows whether the classes are right. Once you've written, moved or renamed one, list its folder and read the names as someone who's new to it would: each should be something they'd expect in a folder of that name.
- The top folder of a program, such as `app/host/src/`, holds its entry points, with their tests, and a folder for each thing that the program is made of. Any other class there reads as something that matters to the whole program, as `sshPidFile.ts` did. In the app, the same goes for the top of a `lib/` or `services/` folder: a file that's loose there is a thing by itself, and a detail of another goes in that one's folder.
- As the user asked, check who uses each folder there too, not only what it's called, as a name can read well at the top and still be a detail of one other thing. List what imports from it, tests aside, as `git grep -n "health-checks/" app/host/src` does: when only one class does, the folder goes in that class's own (see "A class's folder"). Code that makes something only to hand it to another class isn't a user of it. That class should get it by itself, and then it's plain whose it is. The host server's health checks once sat in `app/host/src/health-checks/`, beside `host-server/`, and the name read well there. But only `HostServer` ran them. The two commands that start one made the checks to hand them to it, which made them look like something the whole program uses.
- A detail that's higher up than the thing it's a detail of, so that two classes can reach it, isn't in the wrong folder: the two are the wrong classes. Find the thing that it belongs to first, rather than another place for the file.

## Classes

As the user asked, each TypeScript file is a class with public and private members, rather than functions and constants loose in the file. In the app, that's each file in `lib/` and `services/` (see "Where files go" in `app/ui/CLAUDE.md`). These files aren't classes:

- A component's own files, which take its name: its `.tsx`, and its `.main.ts`, the part of it that runs in the app's main process (see "Naming files and folders").
- An entry point, which a program starts from or a tool reads: the app's `app/ui/main.ts`, `app/ui/preload.ts`, `app/ui/src/renderer.tsx` and `app/ui/src/reviewRenderer.ts`; the host server's command, `app/host/src/main.ts`; `mockClaudeProgram.ts`, in `app/host/src/host-server/claude-cli/mock-claude-cli/`, which the mock claude of the host server's tests runs, and which holds a class all the same, and a last line that runs it (see "Mocks"); `mocks.ts` and `pageCoverage.ts`, in `e2e/lib/main-process/`, which Node loads into the app that an end-to-end test starts, ahead of `app/ui/main.ts`; a script that npm runs, such as those at the top of `app/ui/scripts/` and `app/doc/src/`, and `app/host/scripts/container/check.ts`; `app/doc/src/browser/docs.ts`, which the documentation's pages run; and a tool's config, such as `app/ui/vite.config.ts` and `app/ui/electron-builder.ts`.
- A test, an interface's file (see "TypeScript"), and `app/ui/src/lib/bridge.ts`, which holds only types.
- What shadcn/ui's CLI wrote: `app/ui/src/lib/utils.ts`, whose `cn` its components import, and the components in `app/ui/src/components/ui/` (see `app/ui/src/CLAUDE.md`).

The rest:

- A file holds one exported class, named after the file in PascalCase, without `.main`: `menuStyles.ts` holds `MenuStyles`, and `claudeCommand.main.ts` holds `ClaudeCommand`. A new file is named after its class, whose name says what it is (see "Choosing names"). A class that only the file uses, such as an error it throws, can sit beside it, and classes that only its class uses go in a folder with it (see "A class's folder").
- Everything the file defines goes in its class: its constants as `static readonly` fields, its functions as methods, and its hooks as static methods, which keep a hook's name, `use` and a capital letter, as React's tools tell a hook by it: `ScrollPosition.useScrollPosition()`. Only its types stay outside the class, as TypeScript takes no types in a class: each interface in a file of its own (see "TypeScript"), and a type alias above the class.
- What other files use is public, TypeScript's default, so it's written without `public`; everything else is `private`. That's TypeScript's `private`, not JavaScript's `#`, as Google's TypeScript style guide says.
- A helper that keeps nothing between calls has only static members and is never made: `Attachments.isImageFile(name)`. Its methods reach the class's other static members through its name, not `this`, so each still works when it's handed on, such as to `map`.
- What keeps state keeps it in an instance's private fields, and what others do with it is its public methods:
  - A service in the app's page is made once, in `renderer.tsx`, and handed down through React context: its class's static `Context`, which `renderer.tsx` provides, and its static `use<Class>()` hook, which a component calls to get it, such as `PagePerformance.usePagePerformance()`.
  - What each component needs one of, such as where its list is scrolled to, is made by its hook, once for each component that calls it: `ScrollPosition.useScrollPosition()`.
  - The app's main process has one of each part for the app's whole run, so its classes keep their state in private static fields, and one that answers the page registers its handlers in a static block, so it answers from the moment `app/ui/main.ts` imports it.
- A method handed on to be called later, such as to an observer or as a prop, is an arrow function in a `readonly` field, so `this` is still the instance when it's called, as `PagePerformance.recordRender` is.
- No constructor parameter properties (see "TypeScript"): declare the field, then set it in the constructor.

## One responsibility

As the user asked, every file and class has one responsibility, so that someone who wants to know how one thing is done, such as how the host server handles its connections, opens the file named for it and reads about nothing else, such as how a key is authorized. That holds for the files that aren't classes too: an entry point, a component, and a script.

`app/host/src/main.ts` once started the server, joined the app's connection to it, authorized an app's key and ran a program for the user, so whoever opened it for one of these read through the others. Now it only runs the command it's given, and each command is a class in a file of its own (see "Handlers"):

```ts
const { exitCode } = await CommandHandlers.handle(CommandInput.of(process.argv.slice(2)));
```

- To find a file's responsibility, say what it's for in one sentence, without "and". When it takes an "and", or the comment at its top lists several jobs, each is a class of its own.
- These are separate responsibilities, even where one thing uses them all: starting something and doing its work; accepting connections, reading what comes in on one, checking it, and carrying it out; authorizing; reading and writing files; running another program; working something out and printing or drawing it; and parsing or validating data and using it. Each goes in the class of the thing it's about, such as the connection, the key or the file, never in one named for what's done (see "Choosing classes").
- Look for the seams: a group of members that share constants or fields the rest never touches, a group of static helpers about one subject, or a comment that introduces a section. Each is a class that hasn't been written yet.
- Something has to bring the parts together, and that's a responsibility too: an entry point picks what to run, and a method such as `ServeCommandHandler.handle()`, in `app/host/src/command-handlers/serve/serveCommandHandler.ts`, says the steps in order. It only calls the others, and does no step itself (see "What a method is for").
- Length doesn't decide it. A long file about one thing stays whole, as do members that change the same state together: apart, a reader would have to open both to follow either. So don't split a class where the parts would have to reach into each other's fields.
- Name each class for the thing it is (see "Choosing classes" and "Choosing names"), and put it where "A class's folder" says.
- When a change would give a file a second responsibility, write the new class in that change, rather than add to the file and split it later. When you review code, point out a file with more than one.
- Its tests follow it: a class taken out of another takes its tests along, into a test file beside it.

## Many of one kind

As the user asked, where the app has many of one kind of thing, each with work of its own, such as a claude for each tab's chat, the class that does the work for one never also keeps track of all of them. Keeping them is a responsibility of its own, in a class of its own: making one and keeping it by its ID, finding the one for an ID, going through them all, and letting one go. `TabClaude` once did both, with a static map of every tab's claude beside the six hundred lines that work with one, so whoever read how a claude answers a message read about every other tab too, and one tab's claude could reach any other's:

```ts
export class TabClaude {
  private static readonly claudes = new Map<number, TabClaude>();
  static ask(run: ClaudeRun, message: SentMessage) { … TabClaude.of(run.page.tabId) … }
  static of(tabId: number) { return TabClaude.claudes.get(tabId); }
  static forget(tabId: number) { … }
  static busyTabs() { … }
  …
  interrupt() { … }
}
```

Now `TabClaudeManager` keeps every tab's claude, and the rest of the app goes through it, as it goes through `HostClients` to reach a host's `HostClient`. A `TabClaude` is the claude of one tab, and knows of no other:

```ts
TabClaudeManager.ask(run, message);
TabClaudeManager.of(tabId)?.interrupt();
```

- The class of one has no static field that holds others of its kind, no static method that makes, finds or goes through them, and no app-wide hook, such as the app quitting, that loops over them. Its static members are its constants, and helpers about one.
- What one needs of the others, such as what Claude does in another session, it's given by the class that keeps them, through its constructor, as `TabClaudeManager` gives each `TabClaude` its `TabClaudeSetup`: it never asks its own class. Something that needs one of them, or all of them, such as another session, asks the class that keeps them.
- Name the class that keeps them for the thing it keeps: the plural, as `HostClients` keeps each `HostClient`, or as the user chose for a tab's claude, `TabClaudeManager`.
- The class that keeps them is the public class of their folder (see "Abstraction"), and the class of one goes in a folder inside it (see "A class's folder"): `tab-claude-manager/` holds `tabClaudeManager.main.ts`, and `tab-claude-manager/tab-claude/` holds `TabClaude` and what only it uses. What both use goes beside the class that keeps them.
- Signs that one is missing: a static `Map` or `Set` of the class's own instances, a static method that calls `new` on its own class and keeps what it makes, and an instance that looks another up through its own class, as `TabClaude.of(otherTabId)`.
- This holds for a keyed store too, whose values aren't instances, such as what you've allowed in each tab's session, by the tab's ID, once the class also has the work for one: the store goes in a class of its own.

## Handlers

As the user asked, code that goes through several cases to pick what to do, as an `if`/`else if` chain or a `switch` on a command, a method or a type of message does, is a list of handlers instead. Each handler is a class that says whether a case is its own (`isMatch`) and carries it out (`handle`). `app/host/src/main.ts` once picked its command so, with other parameters in each case:

```ts
if (command === 'serve' && rest.length === 0) await ServeCommand.run();
else if (command === 'authorize') await AuthorizeCommand.run(rest.join(' '), process.env.FLOQIX_PAIRING);
else if (command === 'run' && program) await RunCommand.run(program, programArgs);
```

Now `CommandHandlers` goes through its handlers, and has the one that matches carry the command out:

```ts
for (const handler of CommandHandlers.HANDLERS) {
  if (handler.isMatch(given)) return handler.handle(given);
}
```

What goes in and what comes out follow the same pattern: a base class for the input and one for the output, which every handler takes and returns, and which each handler's own input and output extend with its own parameters. All of it goes in one folder, with the base classes at its top and a folder for each handler:

```
app/host/src/command-handlers/
  commandHandlers.ts          CommandHandlers, the list, and what happens when none matches
  commandHandler.ts           CommandHandler, the base class, with abstract isMatch and handle
  commandInput.ts             CommandInput, what every command is given
  commandOutput.ts            CommandOutput, what every command comes to
  run/
    runCommandHandler.ts      RunCommandHandler
    runCommandInput.ts        RunCommandInput, with program and programArgs
  setup/
    setupCommandHandler.ts
    setupCommandInput.ts
    setupCommandOutput.ts
```

- `isMatch` takes the base input and only reads it. Exactly one handler matches each case, so their order in the list doesn't matter. What happens when none does is the list's own, after the loop.
- `handle` takes the base input too, and makes its own from it, `const input = new RunCommandInput(given);`, so reading and checking a case's parameters is its input's job, and the handler reads as what it does.
- A handler with no parameters of its own takes the base input as it is, and one with nothing of its own to return returns the base output, rather than each having an empty class. An output that several handlers return, such as `EmptyRequestOutput`, goes beside the base classes. Handlers whose list only has effects, with nothing to hand back, as those of an event, return nothing, and have no output class.
- Name them for the case and then the base class: `RunCommandHandler`, `RunCommandInput`, `RunCommandOutput`. The case's folder is named for the case alone, `run/`, and what only that handler uses goes in it too.
- What a handler works with, such as the processes, comes through its constructor, so the list is made where that is known: once, in a static field, when it's nothing, or for each connection, as `RequestHandlers`, in `app/host/src/host-server/connection/request-handlers/`, does.
- When the cases are kinds of one base class or interface, as each kind of value is rather than a union type (see "TypeScript"), the base handler takes the kind's type and its `isMatch` is a type predicate (`given is Kind`), so `handle` gets the case already narrowed, without an assertion. The case is then the handler's input as it is, as each event is in `app/ui/src/components/claude-input/lib/run-events/run-event-handlers/`, whose `RunEvent` is a base interface with an interface for each kind, such as `StepRunEvent`.
- To add a case, write its handler and put it in the list. Don't add an `if` beside the loop.

It's for four cases or more that each do or work out something of their own. These stay as they are:

- Two or three cases, and guards that return early from one job.
- Cases that only pick a value or some words for a value. Where it's one of a fixed set, such as a task's status, its class carries them, as `TaskStatus` does its label (see "TypeScript"). Otherwise they're a `switch`, or a table: an object typed by an interface with a field for each value.
- Cases that all take the same parameters and are an expression each, such as how to compare two tasks by each column.
- A component's JSX. What it draws for each case is a component of its own, picked where it's drawn.
- Cases that only change the fields of the class they're in, which would have to reach into it from outside (see "One responsibility").
- Code that runs for every byte or pixel, where a call for each case costs too much.

## A class's folder

As the user asked, when a class is the only one that uses some others, it gets a folder of its own, named after it, and they go in it with it. `Png`, in the end-to-end tests, is all that uses `PngChunks` and `PngRows`, so the three are in `e2e/lib/png/`, and the folder's name says which class the others are there for:

```
e2e/lib/
  png/
    png.ts
    pngChunks.ts
    pngChunks.test.ts
    pngRows.ts
    pngRows.test.ts
```

- The folder takes the class's name in kebab-case, as every folder's is (see "Naming files and folders"): `png/` for `Png`, `tab-claude/` for `TabClaude`. The files keep their names in it, and in the app, a class with a file for the page and one for the main process, such as `appUpdates.ts` and `appUpdates.main.ts`, has both there.
- TypeScript has no package-private, so the classes in the folder stay exported, for its class alone: nothing outside the folder imports them, only the class it's named after. When something outside needs what one does, give the folder's class a method for it (see "Abstraction"), rather than reach into the folder.
- The same goes for a class that several of the folder's classes use, and nothing outside it: it goes in the folder of the closest class whose folder holds every class that uses it, as a component that several others use goes in the folder of the closest component that holds them all (see `app/ui/src/components/CLAUDE.md`). So folders nest: `app/host/src/host-server/processes/` holds `event-log/`, as only `EventLog` uses `LineReader` and `FileRange`, and nothing outside `processes/` uses `EventLog`.
- A test belongs to what it tests and sits beside it, in its folder. So a class that only one class's test uses, such as `RecordingConnection`, which `hostServer.test.ts` connects to the server with, goes in that class's folder too. Any other test that uses a class, such as an end-to-end test that drives `App`, uses it from outside.
- So does an interface that only the folder's classes use, with each interface in a file of its own, in an `interfaces/` folder inside it when there's more than one (see "TypeScript").
- Only a class gets a folder, or a mock with what it mocks (see "Mocks"), or each case of a list of handlers (see "Handlers"), or in `app/host/`, each kind of host, for what's that kind's alone (see "Where containers and SSH hosts differ" in `app/host/CLAUDE.md`, which says where those go, whatever uses them). What only a component uses goes in the component's `lib/` (see "Where files go" in `app/ui/CLAUDE.md`), what only an entry point uses goes in a folder beside it, such as `app/ui/scripts/lib/`, and an interface that only another interface uses stays beside that one.
- In the app, the folder goes where its class belongs, in the `lib/` or `services/` of what uses it (see "Where files go" in `app/ui/CLAUDE.md`), such as `app/ui/src/components/claude-input/lib/tab-claude-manager/tab-claude/`.
- When something outside the folder needs one of its classes, first check that the two that need it are the right classes, as that's often a sign that they aren't (see "Checking the folders"). When they are, and the use has nothing to do with what the folder's class is for, move that class out, to the folder of the closest class that holds both, or when no class's folder does, to where a new file that both use would go. When only the folder's own class is left in it, move that back out too, and remove the folder.
- At the top of a program, such as `app/host/src/`, a class has a folder even when it's alone in it, as only the entry points are loose there (see "Checking the folders").

## Mocks

As the user asked, where a test can't use the real thing, such as claude, which costs tokens, or Docker, which the machine may not have, no code uses that thing directly. An abstract base class says what it does, the real one and its mock both extend that, and a provider says which of the two it is. Everything else asks the provider for one, gets it as the base class, and can't tell which it was given. A mock is anything that isn't the real thing: a stub, a recording, or one that a test scripts.

The end-to-end tests, for one, check what the app shows of claude's work, not whether claude works. So there the provider gives the mock, which calls no model and does the same each time, and in the app that people use, it gives the real one. All of it is in one folder:

```
claude-cli/
  claudeCli.ts                the base class, ClaudeCli, which everything else uses
  claudeCliProvider.ts        ClaudeCliProvider, which gives the real one or the mock
  realClaudeCli.ts            RealClaudeCli, the claude that's installed
  mock-claude-cli/
    mockClaudeCli.ts          MockClaudeCli, the mock
    mockClaudeCliFeeder.ts    MockClaudeCliFeeder, which has what a test wants the mock to answer
```

- The base class is named for the thing, `ClaudeCli`, the rest after it, `RealClaudeCli`, `MockClaudeCli`, `ClaudeCliProvider` and `MockClaudeCliFeeder`, and the folder after the base class, `claude-cli/`. Where there are several real ones or several mocks, each is named for what tells it from the others, such as `HostClaudeCli`, a claude that runs on a host, or `RecordingClaudeCli`, a mock that records what it's told. The base class is a class even when it has only abstract methods, not an interface, and what all of them do alike is written once, in it, so the tests run it too.
- Once there's a mock, only the provider names the real one or the mock, and only it makes one. Everything else takes, keeps and hands on the base class, as `ProcessesOptions`' `claude` does. It never asks which it has, by a flag, by `instanceof` or by a field, and nothing in it is there only for the mock, such as an option for the arguments that a mock's script needs. Where it seems to have to know, the base class lacks a method.
- A provider is told when to give the mock, and gives the real one otherwise. What tells it is what the program was started with: a flag for the app, such as `--mock-claude`, and an environment variable for the host server, which each program reads in one class for all of its providers. It never works out for itself that a test is running, as the end-to-end tests run the same app that people install.
- What the real one needs to work, such as the folder its data is in, is for the provider to know, so whoever asks for one says only what it alone knows, such as the folder that a claude works in.
- Where only unit tests use the mock, the provider has nothing to choose between, and gives the real one. It's there all the same, so that nothing else names it.
- As the user asked, a unit test makes the mock itself, and hands it to the class it tests, which takes the base class as an optional parameter and asks the provider when it's left out: `constructor(claude: ClaudeCli = ClaudeCliProvider.get())`.
- As the user asked, what a test wants the mock to answer, such as an error from claude or a certain reply, goes through a class of its own beside the mock, its feeder, so that none of the code in between carries it. An end-to-end test, which has the app in a process of its own, writes it to a file or a folder that the app's flag names, as `--mock-claude=<file>` does, and the feeder reads it there. So the way in is there only in an app that was started with the mock, never in the one that people use. A unit test can hand it to the feeder, or to the mock itself. A mock that's told only one value, such as the words that dictation hears with `--mock-speech=<words>`, needs no feeder: the provider hands it the flag's value as it makes it.
- When what you mock isn't a class, such as a CLI, a library or an operating system's service, write a wrapper for it: the real class, with a method for each thing our code has it do. `RealClaudeCli` is one for `claude`.
- A mock that has to run in a process of its own, as claude does, is still a class that extends the base class, and starts a program of its own. The program is an entry point, in a file beside the mock, but it's written as a class too, with one line under it that runs it, such as `new MockClaudeProgram().run();`.
- The folder goes where "A class's folder" says, by what uses the base class and the provider, tests aside. What only one of its classes uses goes in a folder with that one, inside theirs, as `mock-claude-cli/` does.
- These may name the real one or the mock too: the test of each, beside it; a test that runs the real program on purpose, and skips where it isn't installed; and where a real one is a part of another class, as `HostClaudeCli` is of `HostClient`, that class, which the provider then asks for one.
- Two things look like this and aren't, as nothing in the program picks between them and a real one: a class that a test hands over to hear what it's told, such as `RecordingListener`, and what a test changes around the whole program, such as the clock and the internet in the end-to-end tests (`e2e/lib/main-process/mocks.ts`).

What this section rests on, from Rice's service stubs to the plugins that say which to use, is in [sources.md](sources.md).

## Object literals

As the user asked, a function never hands back an object literal of functions that share its variables, as this helper of `app/host/src/main.test.ts`'s did:

```ts
function hostServer(args: string[], where: { socket: string; data: string }) {
  const child = spawn(process.execPath, [MAIN, ...args], { env: { ...process.env, HOST_SERVER_SOCKET: where.socket, HOST_SERVER_DATA: where.data } });
  let output = '';
  let errors = '';
  child.stdout.on('data', (chunk: string) => (output += chunk));
  child.stderr.on('data', (chunk: string) => (errors += chunk));
  return {
    child,
    output: () => output,
    errors: () => errors,
    // Resolves with its exit code once it has ended.
    async ended() {
      const [code] = await once(child, 'close');
      return code;
    },
  };
}
```

Such an object is a class in all but name: it has state and methods, but no name, no file and no type of its own. So write the class, and hand back an instance of it, made with `new`. What the functions shared becomes its private fields, each function a method, and what the helper did to make it the constructor:

```ts
export class HostServerCommand {
  readonly child: ChildProcessWithoutNullStreams;
  private outputText = '';
  private errorText = '';

  constructor(args: string[], where: { socket: string; data: string }) {
    this.child = spawn(process.execPath, [HostServerCommand.MAIN, ...args], { env: { … } });
    this.child.stdout.on('data', (chunk: string) => (this.outputText += chunk));
    this.child.stderr.on('data', (chunk: string) => (this.errorText += chunk));
  }

  output() {
    return this.outputText;
  }

  …
}
```

- The same goes for such an object kept in a field or a list rather than handed back. Often the object that keeps it can do its job itself: `Connection`, in `app/host/src/host-server/connection/connection.ts`, is the `Listener` that the processes it follows send their events to, rather than keeping an object literal with a `send` of its own.
- The class follows "Classes": a file of its own, named after it, in the app in the `lib/` of what uses it. Choose its name afresh, for what it is (see "Choosing names"), rather than keep the helper's.
- A constructor can't wait, so when making the object has to, as a connection waits until it has connected, a static method makes it and resolves with it: `await RecordingConnection.open(at)`.
- Don't spread an instance into an object literal to add to it, as `{ ...store, request, close }` did: extend its class, or keep the instance in a field.
- A type worked out from what a function returns, such as `Awaited<ReturnType<typeof connectTo>>`, shows that a class is missing: write it, and use its name.
- A hook that gives its component such an object gives it an instance of the hook's class instead, made once for the component, as `ScrollPosition.useScrollPosition()` does. When what the instance keeps changes what the component draws, the instance tells a `ChangeNotifier` (`app/ui/src/lib/changeNotifier.ts`), in a private field, of each change, and the hook has the component drawn again then through `ChangeNotifier.useChanges`, as `HostStatuses.useHostStatuses()` does. The component reads what it draws through the instance's methods: `check.state()`, not a `state` handed back beside `start` and `stop`.
- A promise and the functions that settle it stay together in the object `Promise.withResolvers()` makes, rather than in an object literal of your own around them: `call.resolve(result)`, then `await call.promise`.
- Data stays a literal: an object of values alone, such as a message in JSON or what a test's setup gives it, typed by an interface where it has a name. So does a table of cases whose functions share nothing, such as `KINDS` in `imageKinds.main.ts`, where each kind of image has its own test of a file's first bytes, and so do a component's props and a context's value, callbacks and all, as React takes them.
- So does an object that an API takes in a shape of its own, with the callbacks it asks for: a library's options, a Vite plugin, and the bridge that `preload.ts` hands `contextBridge`, which copies only an object's own properties, so a class's methods would never reach the page.

## What a method is for

As the user asked, before you write, change or review a method or a class, work out what it's for: what it does for the code that calls it, which stays the same however it's done. Its body says that and nothing more, a line for each thing it does, each a call named for what happens. How each thing is done doesn't change what the method does, so it goes in the class it's about, behind a method named for what it does, or in a class of its own when no class is about it yet (see "Choosing classes").

`ServeCommandHandler.handle()`, in `app/host/src/command-handlers/serve/serveCommandHandler.ts`, is for running the host server, with its SSH server beside it, until it's told to stop. It used to work out for itself whether there's an SSH server to run, which signals mean stop, and that a second signal mustn't stop it twice:

```ts
const ssh = fs.existsSync(Ssh.SSHD_CONFIG) ? new Ssh(DATA, log) : undefined;
let stopping = false;
const stop = (signal: string) => {
  if (stopping) return;
  stopping = true;
  log(`${signal}: ending every process`);
  ssh?.stop();
  server.close();
  void processes.shutdown().then(() => process.exit(0));
};
process.on('SIGTERM', () => stop('SIGTERM'));
process.on('SIGINT', () => stop('SIGINT'));
```

Whether there's an SSH server to run is for `SshServer` to know, as `Ssh` is called now, since it knows where its config is. What it takes to stop the host server is for `HostServer` to know, and the signals are for a class of their own, `StopSignals`, which stops the server once, on the first, and ends the program when it has stopped. So it says only what happens:

```ts
const sshServer = new SshServer(DATA, ServerLog.write);
sshServer.start();
StopSignals.onStop(async (signal) => {
  ServerLog.write(`${signal}: ending every process`);
  sshServer.stop();
  await server.stop();
});
```

- To tell what from how, ask of each line whether the code that calls the method would see any difference if it were done another way. If it wouldn't, the line is how, and goes behind a name.
- A method either says what happens, step by step, or does one step itself, with what that step takes, as `SshServer.start()` looks for its config. Not both: a `handle()` that calls `server.listen()` and then spells out `process.on('SIGINT')` reads at two levels at once.
- Name a class for what it is and its public methods for what they do for the caller, such as `StopSignals.onStop()`, never for how they do it (see "Choosing names"). What it takes to do it, such as a path, a port or how long to wait, is the class's own: `sshServer.acceptsConnections()`, not `sshServer.isListening(PORT, 20000)`.
- A class is for one thing too (see "One responsibility"): its public methods are what it's for, and a job of its own inside it, such as finding where each line of a file ends, goes in a class of its own. "Counters" is this rule for a counter.
- A component is for what it draws and what each event on it does. How it keeps a list at its end, measures an element or times something goes in a class with a hook, as how the conversation scrolls goes in `ConversationScroll.useConversationScroll()`.
- Don't wrap what already says what it does: `server.stop()` is a step as it stands. A class earns its place by putting how something is done behind a name for what is done, not by renaming a single call.
- Saying what code is for changes how it reads, not what it does: keep its behaviour, its messages and its timing as they were, and let the tests show it.

## Counters

As the user asked, a counter you'd otherwise keep by hand, such as where a loop has got to in a buffer, the next number to hand out, or how many tries are left, is an object's private state. Its public methods say what happens at a high level, such as `nextLineEnd()` or `newId()`, never the counter, so the code that uses it reads as what it does rather than as sums on an index. The object's class follows "Classes": it's made with `new`, and has a file of its own, named after it, in the app in the `lib/` of what uses it.

So rather than stepping through a file's bytes in place:

```ts
for (let done = 0; ; ) {
  const read = fs.readSync(fd, buffer, 0, EventLog.CHUNK, done);
  if (read === 0) break;
  for (let at = buffer.indexOf(10); at !== -1 && at < read; at = buffer.indexOf(10, at + 1)) ends.push(done + at + 1);
  done += read;
}
```

an object keeps how far it has read and where it found the last line break, and says where each line ends:

```ts
const lines = new LineReader(fd);
while (lines.hasNextLine()) ends.push(lines.nextLineEnd());
```

- Where nothing needs counting, keep no counter: walk a list with `for…of`, or with its own methods, such as `map`, `filter`, `some` and `findIndex`, and count what matches with `filter(…).length`.
- A count that's part of what the code works out, such as how often each script ran, is a field of the object it builds, added to through a method named for what it records, such as `record(script)`.

## TypeScript

The type checks run strict, and take no JavaScript (`allowJs` is off), so write a new file in TypeScript, `.ts` or `.tsx`.

- TypeScript only checks: Vite and Node remove the types as they load each file, and nothing of ours is compiled into another file but the app's preload (the `run-floqix` skill, in `app/ui/.claude/skills/`, says how). So use only TypeScript that can simply be removed: no `enum`, no `namespace` and no constructor parameter properties (`erasableSyntaxOnly` reports them). Import a type with `import type`, which `verbatimModuleSyntax` requires. In the files Node runs, import our own files with their `.ts` extension, as Node needs it; the app's page's files import without it, and through `@/`, as Vite finds both.
- As the user asked, each interface has a file of its own, named after it, such as `PermissionRequest.ts`: the interface with its comment, and the imports it needs. An interface is a type, so in the app its file goes in the `lib/` of what uses it (see "Where files go" in `app/ui/CLAUDE.md`), and elsewhere in the folder of what uses it, and when only a class folder's classes use it, in that folder (see "A class's folder"). When a folder holds more than one interface, they go in an `interfaces/` folder inside it, such as `app/ui/src/lib/interfaces/`. An interface file imports our own files by relative path with their `.ts` extension, as both the page and the files Node runs may import it. An interface that only the app's main process uses ends in `.main.ts`, as the files it serves do, such as `KeptRun.main.ts`, so that only `tsconfig.node.json` checks it: otherwise the page's check takes in what it imports, such as Electron's types, and with them Node's. This is for interfaces only: a component's props stay just above it (see "Props"), and a type alias (`type X = …`) stays in the file it's written in.
- As the user asked, never write a union type, the `|` between types: not `string | number`, not `'kind' | 'name'` as a field's type, and not `{ step: 'idle' } | { step: 'busy'; … }`. Where a value can be one of several kinds, write what they have in common as a base class or an interface, have each kind extend or implement it, and have what takes the value ask for that type. Pick whichever fits: a base class when the kinds share code, or when what uses them calls methods each kind carries out its own way, and an interface when they share only a shape, such as data from JSON. What does something different for each kind does it through a method each kind has, or a list of handlers (see "Handlers"), rather than by testing a field. As the user asked, a fixed set of values, which other languages would make an `enum` and TypeScript here can't (see above), is the same, however it's written, as `keyof typeof TONES` and `(typeof STATES)[number]` write one without a `|`: a base class or an interface for the set, whichever fits, and a class for each value that extends or implements it. A task's priority, once `'urgent' | 'high' | 'medium' | 'low' | 'none'`, is a `TaskPriority`, in `app/ui/src/lib/task-priority/`, with `UrgentPriority`, `HighPriority`, `MediumPriority`, `LowPriority` and `NoPriority`, each carrying what's its own, such as its text and its label. Data that's saved or sent, such as a `Task` in JSON or on its way from the main process to the page, can't carry a class's instance, which arrives as a plain object, so its interface keeps the value's text, `priority: string`, and what reads it turns it into the class there: `TaskPriorities.of(task.priority)`. That's a class of its own, which has every value of the set (see "Many of one kind"), never the base class: a base class that imports the classes that extend it fails as it loads, with `Cannot access 'TaskPriority' before initialization`.
- As the user asked, that covers a value that may be missing too, `T | undefined` and `T | null`, wherever it's written:
  - A field or property that may be missing is optional, `timer?: NodeJS.Timeout`, and left out rather than set to `null` or `undefined`. That goes for data that's saved or sent as well, where the code that reads what was saved before turns a `null` it finds into a missing field, as it reads it. But an earlier version of the app may read that data too: one that Go back installs opens what this one saved, and one that hasn't been updated gets what an updated host server sends. So before you change what's saved or sent, read how the last versions check it, with `git show v1.8.0:<file>`, and where one needs the `null`, keep it in what's written, as `NoProjectNulls` does for a task's `projectId`, in `app/ui/src/services/session-store/`. Without it, going back to 1.8.0 deleted every task in no project.
  - What a method may not find, it returns without a return type written, for TypeScript to work out: `of(tabId: number) { return this.claudes.get(tabId); }`.
  - React's state and refs that start empty are `useState<string>()` and `useRef<HTMLDivElement>(null)`, whose types React's own give.
  - A variable that's set later becomes a `const` set once, with the work that sets it moved into a method that returns it, or a field of the class that does that work.
  - Where a missing value has work of its own, such as a label or what to draw, it's a class of the set, as `NoPriority` is of `TaskPriority`, rather than a missing value that each caller checks.
- A union that a library's own types already have, such as what a DOM API returns, is used as it is, and narrowed where it's read, and a type TypeScript works out by itself, such as what `find` returns, isn't written out.
- As the user asked, never write a type that takes fields away from another type or picks some of them: no `Omit`, `Pick`, `Exclude`, `Extract` or `NonNullable`, and no `Record`. Where one type has fewer fields than another, write a hierarchy: the smaller as an interface of its own, or a class where it has code, and the larger extending it with the fields it adds. A task as Claude writes it with `create_task` is `ClaudeTaskDraft`, with a name, a description and a project, and `TaskDraft`, the one you write on the New task page, extends it with `images`, rather than `Omit<TaskDraft, 'images'>`. Where code needs only some of a type's fields, as a method that reads only a task's name and description does, write an interface with those fields, have the type extend it, and have the code ask for that interface. Where a type stands for one kind among several, as `Extract<RunEvent, { type: 'run' }>` did, that kind gets an interface of its own, named for it, and the code uses its name. A table of a value for each kind, which `Record<Kind, string>` typed, is a field of each kind's class where the kinds are a fixed set of values, and otherwise an interface with a field for each kind; a map from keys known only as the code runs, which `Record<string, string>` typed, is a `Map`, or, where it's data from JSON or for it, an interface with an index signature (`[name: string]: string`), named for what it holds. A library's own types that use them, such as React's, are used as they are, but where our code would take some of a library type's fields away, as `Omit<ComponentProps<'button'>, 'className'>` did, write an interface with the fields it takes instead.
- As the user asked, a parameter is never typed `| undefined`, as in `cwd: string | undefined`: it makes every caller pass `undefined` by hand, and hides which parameters a caller can leave out. Mark a parameter that may be left out as optional instead (`cwd?: string`), and move it after the required ones, since TypeScript requires them first, as in `startForLookup(purpose: string, skillsFolder: string, cwd?: string, host?: HostClient)`. When a caller would then have to pass `undefined` by hand to reach a later parameter, as one that has no pairing but has an event store would, the method takes an options object instead: an interface for its parameters, in a file of its own, with an optional field for each one it can do without, as `ConnectionOptions` is in `app/host/src/host-server/connection/`. That goes for constructors, a callback's type (`(account?: string) => void`), and an interface's methods too. The one exception is a setter, which TypeScript doesn't allow to be optional.
- No `any`, `@ts-ignore` or `@ts-expect-error`. Narrow a value (`if (!element) return;`) rather than assert its type with `as` or `!`. Where nothing else will do, such as where data comes into the app or the host server (JSON from claude, from disk or over a connection, or what the page sends the main process), an assertion is fine, with a comment that says why it holds.

## Choosing names

As the user asked, a name says what a thing is to the code that uses it, in words that someone who has never read this code takes the right way. That holds for every name, of a file, folder, class, interface, method, field or variable, the website's too: "Naming files and folders" says how a name is written, and this says which words go in it. Where the thing has an established technical term, such as a host or a task's ID, the name uses it: the `user_facing_language` skill (`.claude/skills/user_facing_language/SKILL.md`) has the terms.

`RecordingListener`, in `app/host/src/test-helpers/recordingListener.ts`, shows what goes wrong otherwise, as it was once `Follower`. The tests hand it to a process as its `Listener`, and it records the events the process sends it, so that a test can read them or wait for one. `Follower` said none of that. It came from the host server's own word for what a listener does with a process, "follow", and to anyone who hadn't read that code, a follower is someone who follows an account on social media.

- Write a name for where it's read, by someone who hasn't opened its file: `new Follower()` in a test said nothing of what the thing was to that test. Name a thing for what it is and what it does, not for how it relates to something else, and a class with a noun for the thing it is, never for a protocol or an activity (see "Choosing classes").
- Work a name out in three steps, which Feitelson's studies of how developers choose names found lead to better names: list what a reader needs to know about the thing, such as what kind of thing it is, what it does that others of its kind don't, and whether it's only for tests; choose the established term for each, or the plainest word where it has none; and put the words together, with the kind of thing last, as in `RecordingListener`.
- Before you keep a name, ask what else someone could take it to mean, as *The Art of Readable Code* says, and choose another if a meaning it has elsewhere would mislead them.
- Build a name from the words the code already gives the same thing: the interface it implements, the class it extends, and what its callers call it, as the tests called a `Follower` `listener`. Not from a word only this code uses that way, a metaphor or an abbreviation, which a newcomer would have to look up.
- A longer name that's clear beats a shorter one that isn't, as Swift's API Design Guidelines say: clarity where a name is used matters more than brevity.
- If a name needs an analogy to explain it, as `Follower`'s comment did with "as a connection is to the processes it follows", choose another. The comment above a class starts by saying in plain words what it is and what it's for.
- This holds for a name you keep, too: when you move or rewrite something, such as a helper you turn into a class, check its name rather than carry it over, as `Follower` carried over the name of the tests' `follower` helper.

## Naming files and folders

Files are named as is usual in React projects, and folders, as the user asked, all in lower case:

- A folder's name is in lower case, with hyphens between words (kebab-case), whatever it holds. A component's folder takes the component's name, such as `sidebar-tab/` for `SidebarTab`, a class's folder the class's, such as `event-log/` for `EventLog` (see "A class's folder"), and a folder of several things is named for them, such as `common/`.
- A component and the files that are only its own take the component's name in PascalCase (camelCase with a capital first letter), the name you import and write in JSX: `SidebarTab.tsx`, `SidebarTab.css`, `ClaudeInput.main.ts`. shadcn/ui's components keep the names its CLI gives them (see `app/ui/src/components/ui/CLAUDE.md`).
- A file that holds a class is named after it in camelCase, such as `menuStyles.ts` for `MenuStyles`, and `scrollPosition.ts` for `ScrollPosition`, whose hook is `ScrollPosition.useScrollPosition` (see "Classes"), and an interface's file after the interface, such as `ForkResult.ts` (see "TypeScript"). In the app, either goes in a `lib` or `services` folder (see "Where files go" in `app/ui/CLAUDE.md`), or in a class's folder inside one, not beside the component.
- In an import, write each name's case exactly as it is on disk: Windows and macOS find `sidebar/` when an import says `Sidebar/`, and Vite builds it without a warning, so only Linux would catch the mistake.
- To change only a name's case, use `git mv`, as git on Windows and macOS misses the change otherwise. A folder has to go through another name, as `git mv Foo foo` fails on Windows: `git mv Foo foo-renaming`, then `git mv foo-renaming foo`.

## Tests

As the user asked, every test has three sections and one assertion, so each reads as one case, what it starts from, what happens and what comes of it, and a failure names the one thing that broke.

- The sections come in this order, each opened by a comment line of its own: `// Given`, what the test sets up; `// When`, the one thing it does; and `// Then`, what it checks. Other comments go inside them as usual, and a blank line comes before `// When` and `// Then`.
- A test has one assertion. When what it checks is an object with several fields, keep it one test: build the whole object you expect, then compare it in one assertion, rather than one assertion for each field. A field whose value changes from run to run, such as a time, takes its value from what you check, as `startedAt` does here:

  ```ts
  // When
  const [info] = processes.list();

  // Then
  const expected = { process: 'first', args: ['-p', '--verbose'], cwd, startedAt: info.startedAt, running: false, input: 2, seq: listener.events.length, exit: { code: 0, signal: null } };
  assert.deepEqual(info, expected);
  ```

- When a test would check separate things, such as what a call answers and what it leaves on disk, make it a test for each, named for what it checks. Set up what they share through a helper, so each still reads whole.
- Cases of one rule, such as the inputs a parser takes, are a test each, or one assertion over all of them, such as `assert.deepEqual(names.map(Attachments.isImageFile), [true, false])`. Not a loop of assertions.
- The assertion is in `Then`, not in a helper the test calls, except where the check is more than an `assert`, such as the end-to-end tests' `Screenshots.check`, which compares a screenshot with its reference screenshot: that call is the test's one assertion. A wait that fails when it runs out of time isn't an assertion either: a wait for what the test does, such as `await listener.untilEnded()`, goes in `When`, and one for what it sets up to be ready, such as claude having started, goes in `Given`.
- When what you check is that something fails, `When` holds the call, as a promise or in a function, and `Then` asserts it:

  ```ts
  // When
  const saving = Attachments.savePastedImage('text/html', PNG);

  // Then
  await assert.rejects(saving, /Only a PNG, JPEG, GIF or WebP image can be pasted/);
  ```

  For a call that throws, `When` holds it in a function, such as `const write = () => processes.write('typing', 3, 'c\n');`, and `Then` asserts `assert.throws(write, /came before input 2/);`.
- A test that can't run here, such as where claude isn't installed, skips through the test's `skip` option when that's known before it starts, or else at the top of `Given`. Cleanup, such as `t.after(() => …)`, goes in `Given` beside what it cleans up.

## Components

These cover the React components of the app's page, in `app/ui/src/`. Which folder each component goes in is in `app/ui/src/components/CLAUDE.md`.

### Imports

A parent imports its children by relative path, such as `./components/sidebar-tab/SidebarTab`. Everything else imports a component with the `@/` alias and its full path, such as `@/components/sidebar/components/session-list/SessionList`.

### Props

A component in TypeScript types its props with an interface named after it, `<Component>Props`, just above it (see "TypeScript").

- Its props never include `className` or `style`, or class names under another name: what a caller may change about how it looks is a prop named for what it means, such as `ReplyMarkdown`'s `tone`, and the component picks its own classes for it (see "Only the component that draws an element styles it" and "Writing an element's classes" below).

### Event handlers go in the component they listen to

If an event handler listens for an action taken on a component, such as a key press in the text box or a click on a button inside it, the handler goes in that component itself, not somewhere else. Don't write it in the page or component that uses this one and pass it in as a prop, and don't attach it from outside with a ref or `addEventListener`.

- Keep the state the handler reads in the component too. `TextBox` holds the draft, so its own `handleKeyDown` can send the message on Enter.
- When the page or component that uses a component needs to know what happened, give the component a prop named for the result, such as `onSend`, and call it from the handler. `TextBox` works out what Enter means and calls `onSend(text)`, and `ClaudeInput` only decides what to do with the message.

### Only the component that draws an element styles it

As the user asked, an element's classes and CSS are set only by the component that renders it. No other component or page changes them: it doesn't hand a component a `className` or `style`, or class names in another prop or in data; its CSS doesn't reach into another component's elements, as `.thinking-step .reply-markdown` or `.list > *` would, and neither do its Tailwind classes, as `[&_div]:` or `*:` would; and its code doesn't change them with `classList` or `style`.

- When a component needs another to look different, the other one offers a prop named for what it means, such as `tone` on `ReplyMarkdown`, which takes a `ThinkingTone` for a summary of Claude's thinking, or `animated` on `CollapseChevron`, and picks its own classes for it.
- To place or decorate another component, such as giving it a width in a row or drawing a tree's lines beside it, wrap it in an element of your own and style that, as `StepRun` puts each `StepRow` in a `div` that draws its piece of the tree.
- An element may still follow the state of what's around it, with classes of its own: Tailwind's `group-*`, `in-*` and `has-*`, or a rule in its own component's CSS file that starts from an ancestor, such as `[data-reordering] [data-tab-select]` in `SidebarTab.css`. What inherits, such as the text colour or a CSS variable, passes into children as usual.
- To change the whole window, such as the pointer during a drag, draw a layer of your own over it, as `ResizeHandle` and `ReorderList` do, rather than a class on `<html>` or a rule for every element.
- What a component writes in its own JSX is its own, including what it hands another as children or in a prop, and so are the parts of libraries that leave their look to whoever uses them: Radix's primitives, `@mynaui/icons-react`'s icons, and our icons that only adjust one of those, such as `AcceptEditsIcon`. Shared class strings, such as `DIALOG_BUTTONS` and those in `menuStyles.ts`, are fine on a component's own elements, used whole (see "Writing an element's classes"). shadcn/ui's components take only what `app/ui/src/components/ui/CLAUDE.md` allows.

### Writing an element's classes

As the user asked, nothing merges classes: an element gets exactly the classes you write. Where two of them set the same thing, such as `h-8` and `h-7`, or `text-label` and `text-small`, both stay on it, and the one Tailwind's stylesheet puts later applies, wherever each sits in your list. So never write a class meant to replace another: each thing about an element, its height, padding, text style, colour or cursor, comes from one class in its list.

- A list that never changes is one string: `className="flex items-center gap-2"`, or with a shared string, `` className={`${BUTTON} ${GREY_FILL}`} ``.
- A class that depends on state is a ternary in a template literal, giving `''` when it's off: `` className={`shrink-0 ${open ? 'rotate-90' : ''}`} ``. Not `open && 'rotate-90'`, which gives `false`.
- A long list with several such parts is an array of them joined with spaces, one part a line, as `SidebarTab` writes its row: `className={['relative flex h-8', selected ? 'text-foreground' : 'text-muted-foreground'].join(' ')}`.
- When a state changes something the rest of the list sets, take that class out of the rest and write both sides of the ternary: `forking ? 'cursor-default opacity-40' : 'cursor-pointer'`, as `ForkButton` does, never `cursor-pointer` with `cursor-default` added on top.
- A shared class string, such as `DIALOG_BUTTONS` or a constant in `menuStyles.ts`, is used whole, never with classes added that change what it sets. When you need it at another size or in another state, add that variant where the string is, built from the classes the two share, as `Dialog` builds `DIALOG_BUTTONS` and `DIALOG_BUTTONS_SMALL`.
- Sizing elements against each other, such as buttons as wide as each other, is their container's job: give the container a grid or a flex row of its own, as `AgentCard` puts its buttons in a grid, rather than adding classes to each that fight its own.
- Tailwind only finds class names written out in full, so build a list from whole names, never from pieces such as `` `h-${size}` ``.
- `cn()` in `app/ui/src/lib/utils.ts` is there only for shadcn/ui's components, which import it (see `app/ui/src/components/ui/CLAUDE.md`). Don't use it in ours.
