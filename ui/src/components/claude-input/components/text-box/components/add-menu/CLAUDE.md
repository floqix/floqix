# AddMenu

The + at the start of the row under the text box, and its menu: Files, which attaches files to the message (see "Attaching files to a message" in `../../CLAUDE.md`), and Skills, which installs skills from the Skills page in the chat's session.

## Installing skills in the session

Skills turns the menu into a list of the skills on the Skills page, with a search field that has the focus. With nothing typed, the list starts with the session's skills, then the ones installed lately in any session, then all of them A to Z, and last the ones Claude has in the session anyway, your personal skills and the project's own, which say Always on. A click or Enter installs a skill or uninstalls it, and the list stays open, its rows where they were. Escape clears the search, then goes back. Manage skills opens the Skills page. Once the session has skills, a pill after the + counts them and opens the list.

- The user picked this from a design review.
- As the user asked, installing only keeps which skills are installed, with the conversation, so they're there again when the app reopens, and in a fork of it: Claude doesn't get them yet.
- The pill takes the agents pill's look (see AgentsPill in `../../CLAUDE.md`).
