# ChatSidePanel

A panel at the right of the chat, which lists what Claude made in the chat (see `components/artifact-list/CLAUDE.md`), and which the button in the chat's top right corner, or Ctrl+Shift+B (Cmd+Shift+B on a Mac) anywhere in the chat, opens and closes. It slides in from the right and takes its room from the chat rather than covering it, and the chat's column stays where it is unless the panel reaches into it. Drag its left edge to resize it, and double-click the edge to go back to its starting width. Each chat's panel starts closed and stays as you leave it until the app closes; its width is the same for every chat, and kept between runs.

- The user picked this from a design review: a button that stays in the top right corner. As the user asked, the panel has no tabs yet, such as Summary and Files.
- The chat has no top bar yet, so the button sits in the chat's top right corner, and the conversation starts under it.
