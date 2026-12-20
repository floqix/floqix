# components

## What goes in a component's CLAUDE.md

A component's `CLAUDE.md`, or a folder's, says what the user sees and does with it, at a high level and in a few lines. `TextBox`'s says that it's the box you type a message into, which grows with your text up to ten lines and then scrolls. The lower the component, the shorter its notes.

- Leave out how the code works, such as which files, functions or state do what: an agent reads the code for that.
- Don't repeat what other notes say. A component's notes don't explain what the components in it add: `ClaudeInput`'s don't explain the model label or the permission picker, as an agent sees in the code that they're there and reads their own notes for what they do.
- "What goes in CLAUDE.md" in the repository's `ui/CLAUDE.md` says what else the notes hold.

## A component that only one other component uses goes in that component's folder

When a component is used by only one other component, give the parent a folder named after it, in lower case (see "Naming files and folders"), with the parent's file inside, and put the child in a `components` folder inside that. All of a parent's children go in its `components` folder, as its helpers go in its `lib` folder and its services in its `services` folder (see "Where files go" in the repository's `ui/CLAUDE.md`):

```
components/
  sidebar/
    Sidebar.tsx
    services/
      sessions.ts
    components/
      session-list/
        SessionList.tsx
        components/
          sidebar-tab/
            SidebarTab.tsx
            SidebarTab.css
            components/
              MessageAge.tsx
              StatusMark.tsx
```

- A child that has children, a style file (see `src/CLAUDE.md`), a main-process file (`.main.ts`, see the top of `main.ts`), helpers or services of its own gets a folder named after it inside its parent's `components` folder, laid out the same way, as `sidebar-tab/` above.
- A component that two or more components use goes in the `components` folder of the closest component whose folder holds all of them, laid out the same way, like `session-list/` above: both of the sidebar's sections use it, so it sits in `sidebar/components/`, beside `sessions-section/` and `projects-section/`. When no component's folder holds them all, it goes at the top of `components/`.
- Pages in `src/pages` don't count as parents. A component that a page uses stays at the top of `components/`: as a single file, or as a folder named after it when it has children, a style file, a `.main.ts` file, helpers or services. A design review's demos are the exception: they stay in the review's own folder in `src/pages` (see `pages/CLAUDE.md`).
- A parent imports its children by relative path, such as `./components/sidebar-tab/SidebarTab`. Everything else imports a component with the `@/` alias and its full path, such as `@/components/sidebar/components/session-list/SessionList`.
- When a second component starts using a child, move the child up to the `components` folder of the closest component whose folder holds both, or to the top of `components/` when none does.
- `common/` holds general-purpose pieces that aren't about any one part of the app, such as buttons that any part of the app could use (`common/CLAUDE.md` lists them). Put such a piece there even while only one component uses it, laid out by the same rules as above. A button that only makes sense in one place, such as a queued message's Steer, stays with its component.
- `common/dialog/` holds the dialogs that any part of the app could use, including `Dialog`, the popup every dialog is drawn in. A new general-purpose dialog goes there too, laid out by the same rules as above. A dialog that only makes sense in one place, such as the New project popup (`NewProjectDialog`), stays with its component and is built on `Dialog`.
- `ui/` belongs to the shadcn/ui CLI (see `ui/CLAUDE.md`), so its components stay where the CLI puts them, with the names it gives them.

## Naming files and folders

Files are named as in React's own examples, Vite's React template and Airbnb's JavaScript style guide, and folders, as the user asked, all in lower case:

- A folder's name is in lower case, with hyphens between words (kebab-case), whatever it holds. A component's folder takes the component's name, such as `sidebar-tab/` for `SidebarTab`, and a folder of several things is named for them, such as `common/`.
- A component and the files that are only its own take the component's name in PascalCase (camelCase with a capital first letter), the name you import and write in JSX: `SidebarTab.tsx`, `SidebarTab.css`, `ClaudeInput.main.ts`.
- Any other file holds a class and is named after it in camelCase, such as `menuStyles.ts` for `MenuStyles`, and `followEnd.ts` for `FollowEnd`, whose hook is `FollowEnd.useFollowEnd` (see "Classes" in the repository's `ui/CLAUDE.md`), but for an interface's, named after the interface, such as `ForkResult.ts` (see "TypeScript" there). It goes in a `lib` or `services` folder (see above), not beside the component.
- In an import, write each name's case exactly as it is on disk: Windows and macOS find `sidebar/` when an import says `Sidebar/`, and Vite builds it without a warning, so only Linux would catch the mistake.
- To change only a name's case, use `git mv`, as git on Windows and macOS misses the change otherwise. A folder has to go through another name, as `git mv Foo foo` fails on Windows: `git mv Foo foo-renaming`, then `git mv foo-renaming foo`.

## Props

A component in TypeScript types its props with an interface named after it, `<Component>Props`, just above it (see "TypeScript" in the repository's `ui/CLAUDE.md`).

- Its props never include `className` or `style`, or class names under another name: what a caller may change about how it looks is a prop named for what it means, such as `tone="muted"`, and the component picks its own classes for it (see "Only the component that draws an element styles it" and "Writing an element's classes" in `src/CLAUDE.md`).

## Event handlers go in the component they listen to

If an event handler listens for an action taken on a component, such as a key press in the text box or a click on a button inside it, the handler goes in that component itself, not somewhere else. Don't write it in the page or component that uses this one and pass it in as a prop, and don't attach it from outside with a ref or `addEventListener`.

- Keep the state the handler reads in the component too. `TextBox` holds the draft, so its own `handleKeyDown` can send the message on Enter.
- When the page or component that uses a component needs to know what happened, give the component a prop named for the result, such as `onSend`, and call it from the handler. `TextBox` works out what Enter means and calls `onSend(text)`, and `ClaudeInput` only decides what to do with the message.

## CentrePanel: the centre panel beside the sidebar

With its top bar. It shows the chat of the session you're in, and while the Skills page, the Performance page or the Settings page is open, that page in the chat's place (see `src/components/skills-page/CLAUDE.md`, `src/components/performance-monitor/CLAUDE.md` and `src/components/settings-page/CLAUDE.md`). Opening a session goes back to its chat. While the latest version of the app is another than the one running, a banner at its top offers it (see `src/components/update-banner/CLAUDE.md`).

- As the user asked, what the panel shows stays put in the window whatever the panels beside it do, the sidebar or a side panel opening, closing or changing width, rather than staying centred in the panel. It sits in `centre-column` (`src/styles/centreColumn.css`), centred on `CENTRE_HOME`, the panel's middle with the sidebar at its starting width and no side panel open, and a panel that reaches into it narrows it from that side rather than moving it. Content added to the panel goes in `centre-column` too, not `mx-auto`, inside an element with `ref={ColumnArea.ref}` (`src/lib/columnArea.ts`).
