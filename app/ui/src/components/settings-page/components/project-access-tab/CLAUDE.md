# ProjectAccessTab

Settings' Project access tab: which project's sessions can read what was said in which other's, as you've allowed in a chat when Claude asked to (see "Reading another session" in `src/lib/app-mcp-server/CLAUDE.md`). Each row says where the sessions that can read run, as what they read goes there, and has Revoke, which takes it back at once: Claude asks you again when it next needs to.

- No design review picked this tab. It came with the access itself, as what you allow holds until you revoke it, so there has to be a place to. It looks as the In development tab does.
- It's there before you've allowed any, saying so, and where one comes from, as you can't add one here: Claude asks for it, with its reason.
- A row's words are those of the card you allowed it on, so you can tell what you're revoking.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `none.png`: the tab with no access allowed.
- `one-access.png`: one project allowed to read another's sessions, with Revoke.
