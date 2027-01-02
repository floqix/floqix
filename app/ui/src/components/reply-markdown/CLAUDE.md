# ReplyMarkdown

Claude's replies drawn from their Markdown, with syntax highlighting in their code blocks, and a skill's instructions on its page, in the Skills page's place (see `src/components/skills-page/CLAUDE.md`), so they read as a reply does. A code block marked `diff`, `udiff` or `patch` is drawn as the diff of a file Claude changed is.

A link to a web page opens in the browser. A link to a folder opens it in the system's file manager, and a link to a file opens the file in the app the system opens it with, a relative path being from the chat's folder. A program, a script, an installer or a file with no extension is shown in its folder instead, so a click never runs it. Inline code, such as a path in backticks, isn't a link, so Claude is asked to write each file or folder it names in a reply as a link. A chat started before it was asked goes on without it until its conversation is compacted.

In a chat, a click on an image opens it large, as Enter or Space does while it has the keyboard focus (see "ImageDialog" in `src/components/common/dialog/CLAUDE.md`). On an image in a link, a click follows the link. On a skill's page, an image opens nothing.

- As the user asked, each line a diff in a reply adds or removes is on a green or red band, as in the diff of a file Claude changed.
- Also as the user asked, a link to a file or folder opens it in the system, and Claude is asked to write paths as links.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `code-diff-table-links.png`: a reply with a numbered list, highlighted code, a diff, a table and links.
- `image-focused.png`: an image in a reply that has the keyboard focus.
- `thinking.png`: a summary of Claude's thinking, in the thinking tone's grey.
