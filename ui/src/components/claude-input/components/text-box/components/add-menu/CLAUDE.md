# AddMenu

The + at the start of the row under the text box, and its menu: Files, which attaches files to the message (see "Attaching files to a message" in `../../CLAUDE.md`), and Skills, which installs skills from the Skills page in the chat's session.

## Installing skills in the session

Skills turns the menu into a list of the skills on the Skills page, with a search field that has the focus. With nothing typed, the list starts with the session's skills, then the ones installed lately in any session, then all of them A to Z, and last the ones Claude has in the session anyway, your personal skills and the project's own, which say Always on. A click or Enter installs a skill or uninstalls it, and the list stays open, its rows where they were. Escape clears the search, then goes back. Manage skills opens the Skills page. Once the session has skills, a pill after the + counts them and opens the list.

- The user picked this from a design review.
- Which skills are installed is kept with the conversation, so they're there again when the app reopens, and in a fork of it.
- Claude gets a skill as soon as it's installed, even in a chat it's already working in, so /name runs it at once, and it can read the files in the skill's folder without asking. Uninstalling takes it away as fast.
- As the user asked, the skill stays in its own folder: the app links it into a folder it keeps for the chat, rather than copying it, and gives Claude its folder as an extra directory.
- In a session in a container or on an SSH host, the same list syncs skills to the project there instead, for every session in it (see "Synced to containers and hosts" in `src/components/skills-page/CLAUDE.md`), as Claude there can't read the local machine's folders. None is Always on there. A row says while a skill is syncing, waits for the host or couldn't be synced, and the pill counts those that are synced.
- The pill takes the agents pill's look (see AgentsPill in `../../CLAUDE.md`).
