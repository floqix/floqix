# AddMenu

The + at the start of the row under the text box, and its menu: Files, which attaches files to the message (see "Attaching files to a message" in `../../CLAUDE.md`), and Skills, which installs skills from the Skills page in the chat's session, or on a host, opens the page of the session's project.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `open.png`: open over the text box in a session on the local machine, with Files and Skills.
- `open-on-host.png`: open over the text box in a container's session, with Files, and Skills to turn on or off in the project.
- `skills-pill-one.png`: SkillsPill: one skill installed in the session, after the +.

## Installing skills in the session

Skills turns the menu into a list of the skills on the Skills page, with a search field that has the focus. With nothing typed, the list starts with the session's skills, then the ones installed lately in any session, then all of them A to Z, and last the ones Claude has in the session anyway. In a session in a project, those are the ones that are on in the project, and the rest are off there, or couldn't be copied there, as when one is too large, so installing one gives it to that session alone. In no project, they're your personal skills and those in the session's folder, which say Always on. A click or Enter installs a skill or uninstalls it, and the list stays open, its rows where they were. Escape clears the search, then goes back. Manage skills opens the project's page, where a skill is turned on or off for all of the project's sessions (see `src/components/project-page/CLAUDE.md`), or for a session in no project, the Skills page. Once the session has skills, a pill after the + counts them and opens the list.

- The user picked this from a design review.
- Which skills are installed is kept with the conversation, so they're there again when the app reopens, and in a fork of it.
- Claude gets a skill as soon as it's installed, even in a chat it's already working in, so /name runs it at once, and it can read the files in the skill's folder without asking. Uninstalling takes it away as fast.
- As the user asked, the skill stays in its own folder: the app links it into a folder it keeps for the chat, rather than copying it, and gives Claude its folder as an extra directory.
- In a session in a container or on an SSH host, Skills opens the project's page at once, saying that it turns skills on or off in this project, and the pill doesn't show. Claude there can't read the local machine's folders, so a skill can't be installed in one session alone, but it has the copies of what's on in the project. The row was disabled until projects had a page.
- The pill takes the agents pill's look (see AgentsPill in `../../CLAUDE.md`).
