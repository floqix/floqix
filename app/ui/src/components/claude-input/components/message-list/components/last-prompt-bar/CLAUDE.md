# LastPromptBar

The bar over the conversation, which keeps your last message in view: once it has scrolled away, it shows there on one line. A click takes you to it, and the one before it takes its place, so you can walk back through what you asked. Beside it are which of your messages it is, such as "5 of 6", and two arrows, to the message before and to the next one, or after the last, to the end of the conversation.

- As the user asked, the line is your last prompt, a click on it goes to it, and the next one up then shows. They picked this from a design review, over the line without the arrows, the message itself staying at the top, and a line on top of the text box.
- It's empty while there's nowhere to go, as in a short chat that's all in view.
- You can look back as you write: pressing anything in it leaves the cursor in the text box.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `arrows-only.png`: at the first message, in view, so only the arrows, the up one disabled.
- `one-message.png`: your only message, out of view, with the arrows.
- `one-of-three.png`: gone back to the first of three messages, which it counts.
