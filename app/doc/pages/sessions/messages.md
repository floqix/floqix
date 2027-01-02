# Messages

What you can put in a message to Claude: slash commands, files, images, and dictation. Under the text box, you choose the model and how much it reasons.

![The text box, with an image and a log file attached over the message. In the row under it are a plus, a ring, the model, the effort level, the permission mode, a microphone, and the button that sends the message.](../../images/message.webp)

## What's under the text box

| Part | What it does |
| --- | --- |
| **+** | Attaches [files and images](#attach-files-and-images), or gives this session [a skill](../skills.md#use-a-skill-in-one-session). |
| **Ring** | Shows [how full the context window is](#see-how-much-room-is-left), once Claude has answered. |
| **Model and effort level** | Choose [who answers you, and how much it reasons](#choose-the-model-and-the-effort-level). |
| **Permission mode** | Chooses [what Claude may do without asking you](permissions.md#permission-modes). |
| **Microphone** | Starts [dictation](#dictate-a-message). |
| **Arrow** | Sends the message, as Enter does. While Claude works, it [queues the message](queue-messages.md), and with nothing to send, it's a square that stops Claude. |

## Run a slash command

Type / at the start of your message, or after a space. The menu lists the commands that this session has: Claude Code's own, your skills and the project's, those of your plugins, and the prompts of your MCP servers. Keep typing to narrow it.

![The menu of slash commands over the text box. Each command has what it takes after its name, what it does, and whether it's built in, a skill, or from a plugin.](../../images/slash-menu.webp)

Press Enter to run a command, or Tab to put it in your message and add to it. Claude Code's commands that only work in a terminal, such as `/color`, aren't in the menu.

## Attach files and images

Paste them, drop them on the text box, or click **+**, then **Files**. To see an image large, click it, before or after you send the message.

| What you attach | What Claude gets |
| --- | --- |
| **Image** | The image itself, if it's a PNG, JPEG, GIF, or WebP. One message takes up to 16 MB of them. Claude opens the rest as files. |
| **Any other file** | A copy to read. To have Claude change a file, write its path in your message instead. |

In a container or on an SSH host, you can attach only images.

> [!NOTE]
> Copies of all that you attach, images too, stay in the `floqix` folder of your system's temporary files. Claude can read them from every session on your local machine.

## Dictate a message

Click the microphone and speak. Then click ![the check mark](../../icons/check.svg) or press Enter, and a few seconds later your words are in the text box, where you can change them before you send the message. To cancel, click ![the cross](../../icons/x.svg) or press Escape.

A speech recognition model on your local machine transcribes what you say, so your voice never leaves it. Floqix asks before it downloads the model, 78 MB, the first time. Dictation supports only English.

The microphone turns off by itself after about a minute without words, and when you open another session. What you've said until then goes in the text box.

## Choose the model and the effort level

What you choose holds for the session you're in, from your next message. Typing `/model` or `/effort` does the same.

| Setting | Choices | Default |
| --- | --- | --- |
| **Model**<br>Which of Claude's models answers you. A new session starts with the one you chose last.<br>*Under the text box* | Default, which leaves it to Claude Code's settings, or any model that Claude Code offers | Default |
| **Effort level**<br>How much Claude reasons. Some models have only some of the levels, or none.<br>*Under the text box* | [Low, Medium, High, Extra high, Max](#effort-levels) | Your default for new sessions |
| **Default for new sessions**<br>The effort level that every new session starts with, wherever it runs.<br>*At the foot of the effort menu* | Claude Code's default, or one of the levels | Claude Code's default |

### Effort levels

![The effort menu: Low, Medium, High, Extra high, and Max, each with what it's for, and Default for new sessions at its foot.](../../images/effort-levels.webp)

| Level | What it's for |
| --- | --- |
| **Low** | Simple tasks that you want done quickly. |
| **Medium** | Most work. The current models start at it by themselves. |
| **High** | Tricky work. Claude thinks longer. |
| **Extra high** | Long and demanding coding work. |
| **Max** | The hardest tasks. It takes far more tokens and time. |

If your organization sets the level for you, the menu says so, and you can't change it.

## See how much room is left

The ring shows how full Claude's context window is, which holds the conversation and what Claude has read for it. Point at the ring for the numbers. It turns amber at 70% and red at 90%. To free up room, run `/compact`, which has Claude sum up the conversation so far, or start a new session, whose window is empty.

A warning beside the ring says when one of your plan's usage limits is near or reached. Click it to see [how much is used](../settings.md#usage) and when it resets.
