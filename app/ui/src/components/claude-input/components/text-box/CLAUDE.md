# TextBox

The box you type a message into, with the row of tools under it. It starts one line tall and grows with your text up to ten lines, then scrolls.

- As the user asked, it keeps room for its scrollbar from the start, so the text doesn't rewrap when the scrollbar appears.
- Queueing and steering messages, with the send button's queue and steer states and editing a queued message in the box, are noted in `components/queued-messages/CLAUDE.md`.
- The send button's Stop and Stopping states are part of stopping Claude while it works, and while the session waits its turn, its Stop takes back what you sent. Both are noted in `src/components/claude-input/CLAUDE.md`.
- While Claude waits on you to allow or deny something, the box gives its place to the card noted in `components/permission-prompt/CLAUDE.md`, and keeps what you were writing.
- While Claude waits on your answer to the questions it asks you, which the conversation asks (see `QuestionStep`), the box stays, and what you send from it answers them in your own words.
- While the chat can't send, as while its session's host is offline, its placeholder says when you can, and it keeps what you write but sends nothing.
- The + menu's Skills, which installs skills in the session, and the pill that counts them are noted in `components/add-menu/CLAUDE.md`.
- The model and effort pickers after the context meter are noted in `components/model-picker/CLAUDE.md`.
- However narrow the box and whatever is in the row of tools, nothing in the row is drawn over something else, after the user found the effort picker over the permission mode picker. While the tools don't fit on one line, the row leaves out what can best go, a step at a time: the pickers' arrows, then the words in the agents and commands pills, the permission mode's name, and the effort level's name, which their icons and tooltips tell. When that isn't enough, it wraps onto a second line. It measures what's in it, so a tool added to the row needs no width of its own to be worked out.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `agents-pill-failed.png`: AgentsPill: none at work and one failed, its dot red.
- `agents-pill-none-working.png`: AgentsPill: none at work, its dot grey.
- `agents-pill-working.png`: AgentsPill: one subagent at work, its dot green.
- `commands-pill-failed.png`: CommandsPill: none running and one failed, its square red.
- `commands-pill-none-running.png`: CommandsPill: none running, its square grey.
- `commands-pill-running.png`: CommandsPill: one command running, its square green.
- `dictating.png`: the bar that takes the tools' place while you dictate, with its waveform and time masked.
- `editing-queued-message.png`: EditingQueuedMessage: the line over the text while you edit a queued message, with Cancel edit.
- `effort-levels-open.png`: the effort picker's menu, open on Max.
- `empty.png`: the box in a new chat, with its placeholder, the model and effort pickers, and the permission mode last picked.
- `files-attached.png`: an image and a file attached, as tiles above the text.
- `mic-button.png`: MicButton: the microphone beside the send button.
- `models-open.png`: the model picker's menu, open on Default, over the box.
- `narrowest-row-wrapped.png`: the row of tools in the narrowest window, full, with the agents and commands pills and the usage limit, its words left out and wrapped onto a second line.
- `nothing-heard.png`: the note after a dictation in which nothing was said.
- `permission-modes-open.png`: the permission mode picker's menu, open on Manual.
- `picker-fold-folded.png`: PickerFold at the foot of the model menu: More models, folded.
- `picker-fold-over-scrolled-rows.png`: PickerFold at the foot of the effort menu in the smallest window, with the default effort level at its end, and the levels scrolling under it.
- `picker-fold-unfolded.png`: PickerFold with the older models unfolded under More models.
- `send-button-nothing-to-send.png`: SendButton: grey, with nothing in the box to send.
- `send-button-pressed.png`: SendButton: lighter, while you press it.
- `send-button-ready.png`: SendButton: dark, with something to send.
- `send-button-stop.png`: SendButton: Stop, while Claude works and the box is empty.
- `speech-model-failed.png`: the note when the speech model can't be downloaded.
- `speech-model-offered.png`: the note that offers to download the speech model.
- `with-text.png`: what you dictated, put in the box.

## SlashMenu: the menu of slash commands

Typing a slash at the start of the message, or after a space, opens a menu above the text box of the slash commands the session has: Claude Code's own, your skills and the project's, plugins' skills and MCP servers' prompts. Each row has /name, what it takes after its name in grey, its description, and at its end what it is: Built-in, Skill, Plugin or MCP. Typing after the slash narrows it, from the start of a name or of a word in it, ignoring - : and _, or of an alias, and failing those, anywhere in the name or description, which lists a command without picking it. Up and Down pick, Tab puts the command picked in the box with a space after it, Enter runs it, and Escape closes the menu until you type again. A path such as /etc/hosts opens nothing.

- The user picked this, one list above the box (A), from a design review, over sections that also listed the Skills page's skills to install (B), a narrow menu at the cursor with a card of details (C), and the command highlighted in the box (D). The review is in the commit that added it, `bd534791`.
- Enter runs a command only where Claude Code would, at the start of the message, sending the message with it. One that needs something after its name, whose hint starts with <, goes in the box as Tab puts it while nothing follows it, but /compact, whose hint says that it's optional, runs. With none picked, as after a typo, Enter sends what you typed.
- It goes by the whole word that the cursor is in, not only what's before the cursor, as the command picked takes that word's place. A slash typed in front of a message, such as "review my changes", so finds the commands that match /review. It once listed them all, and Enter sent the message as /compact my changes.
- The list comes from claude itself, its answer to the initialize request, which needs no model: from a claude started for it as the chat's would be, before the chat's own has started, and then from the chat's claude, which says when its commands change, as when you install a skill. So it's the same on the local machine, in a container and on an SSH host. It's read the first time the box takes the focus, and says it's loading until then. When claude can't say, as while the session's host is offline, it's read again once the host is back, or the next time the box takes the focus. Claude Code's commands that only work in a terminal, such as /color, are left out.
- The skills that come with the app are listed by their short names, as the user asked of /task, rather than as /floqix:task (see `plugin/CLAUDE.md` in the app's folder). Typing /floqix finds them too. One whose short name another command has, such as a skill of yours, keeps its full name, so both can be run. A task's page has their full names (see `src/components/task-editor/CLAUDE.md`).
- It's never taller than the room above the box, so it stays in the chat while the box sits in the middle of an empty one.

## Attaching files to a message

With the + and its menu's Files, by dropping files on the box, or by pasting them into it. They show as tiles above your text, and above your message once it's sent. Claude gets the images inside the message, and the other files listed for it to read.

- As the user asked, pasting files, such as a screenshot, attaches them. A copy that holds text as well, as from Excel or Word, pastes its text too, which the user chose over pasting only the files.
- As the user asked, images go inside the message, ahead of its text, so Claude sees them without opening them.

## Dictating a prompt instead of typing it

The microphone beside the send button turns the row under the text into a bar, with an ✕, the waveform of your voice, for how long you've been speaking, and a ✓. The ✓ inserts everything you said at once, at the cursor, for you to read and change, and the ✕ cancels it. Nothing is sent until you send it.

- The user picked the bar from a design review, over words that come up in the box as you speak, and over one button that's the microphone until there's something to send.
- While you dictate, Enter in the box is the ✓, and Escape anywhere in the chat the ✕, so Escape stops Claude only once the bar is gone. A key you hold down does one thing only: it doesn't go on to send what you said, to end the edit you dictated into or to stop Claude, and an Escape that closes something else, such as a page in the side panel, doesn't go on to cancel the dictation.
- What you say goes in the message you began in, so no edit of a queued message can begin or end while you dictate.
- What you say is transcribed on the local machine, so your voice never leaves it. That takes a speech model, 78 MB, which the app offers to download, once, when you first click the microphone, and never downloads by itself. It supports only English for now.
- It's transcribed while you go on speaking, so after the ✓ the words take a few seconds to come, however long you spoke.
- The microphone goes off by itself once no words have come for about a minute, and when the box goes out of sight, as when you open another session, Claude asks for your permission or the side panel covers the chat. What you said until then goes in the box.
- When something keeps it from working, such as no microphone, or no speech in what it heard, a line over the text says so and what to do. When it's the speech model, which a failing disk can corrupt, the app offers to download it again, and keeps what you said until it's there. It checks the model each time it loads it, as a corrupted one can still transcribe, only not the words you said.
- Claude Code has voice dictation of its own, but the service of Anthropic's that transcribes it is for its own apps, so the app can't use it.

## AgentsPill: the button that opens the agent map

Once the conversation has started a subagent, a small round button after the context meter that says how many subagents are at work, "2 agents", after a dot that's green while one works, red once one failed, and grey otherwise. Pointing at it says the state. Clicking it opens the agent map (see `../agent-map/CLAUDE.md`).

- As the user asked, it counts only the subagents at work, so it says "0 agents" once they've all ended. One in the background counts until claude says it has ended, after its turn too.
- Where its row is too narrow, it keeps the dot and the count, without the word "agents".

## CommandsPill: the button that opens the dialog of commands in the background

Once the conversation has run a command in the background, a pill after the agents pill, in its look, that says how many commands are running, "1 command", after a square that's green while one runs, red once one failed, and grey otherwise. Pointing at it says the state. Clicking it opens the chat's commands dialog (see `../commands-dialog/CLAUDE.md`).

- As the user asked, the square is the size of the agents pill's dot, so the two pills read apart by shape and alike by colour.

## PickerFold: the row at the foot of the model and effort menus

The last row of each: More models, which unfolds the older models under it, and Default for new sessions, with the default effort level at its end, which unfolds the levels to pick it from (see `components/effort-picker/CLAUDE.md`). Clicking it again folds them.

- It stays in sight at the menu's foot when the window is too low for the whole menu, and the rows above it scroll under it. A menu has no scrollbar, so nothing says that it goes on, and neither of a new session's fits in the window's default size on macOS and Linux, which left this row out of sight there.
