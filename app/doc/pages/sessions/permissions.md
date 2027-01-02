# Permissions

Claude asks before it does something that you haven't allowed. The permission mode sets how much that is, and you answer each request in the chat.

![A permission prompt. It asks whether to make an edit and shows the diff, with the buttons Open diff, Deny, and Allow once.](../../images/permission-prompt.webp)

## Answer a permission prompt

The prompt takes the text box's place, and keeps what you were writing. It shows the command that Claude wants to run, or the first lines of the diff. Claude waits for your answer, and Floqix [notifies you](../sessions.md#notifications) if its window isn't in front.

| Button | What it does |
| --- | --- |
| **Open diff** | Shows the edit [beside the chat](side-panel.md#read-a-whole-edit-before-you-allow-it), up to 5,000 lines of it, with the words that change marked. A command that changes files shows as a command, with no diff. |
| **Allow once** | Allows only this. |
| **Arrow beside it** | Opens wider choices, where there are any for this request: for the rest of the session, such as all edits, or always, such as a command in this project. |
| **Deny** | Stops Claude, so that you can say what you'd rather have. Escape does the same. |

What you allow for the session holds until you delete the session or quit Floqix. What you always allow becomes a rule in Claude Code's settings, so it holds in a terminal too.

## Permission modes

The menu beside the send button sets the mode for the session you're in, from your next message. A new session starts with the mode you chose last, and your first one in Manual. The modes are [Claude Code's own](https://code.claude.com/docs/en/permission-modes), all but plan mode.

![The menu of permission modes: Auto, Manual, Accept Edits, Don't Ask, and Bypass Permissions, each with what it does.](../../images/permission-modes.webp)

| Mode | What Claude does |
| --- | --- |
| **Manual** | Asks before it edits a file or runs a command that does more than read. |
| **Accept Edits** | Doesn't ask before it edits files in the folder it works in or runs simple file commands there, such as `mkdir`, `mv`, and `rm`. It asks before other commands. |
| **Auto** | Rarely asks. Before Claude acts, another model reviews what it's about to do and blocks what looks risky. That means fewer prompts, but it doesn't guarantee safety. |
| **Don't Ask** | Never asks. What it would have asked about is denied, unless a rule of yours in Claude Code allows it. |
| **Bypass Permissions** | Does nearly everything without asking. Anthropic advises it only where Claude can't do damage, such as in a virtual machine without internet access. On an SSH host that you set up as root, a message in this mode is refused. |

If you allow every edit for the session on a permission prompt, that session switches to Accept Edits. Others stay as they are.

## Rules for what's always allowed or denied

Claude Code's [settings files](https://code.claude.com/docs/en/settings) can have rules for what Claude may always do, never do, or always has to ask about. They hold in Floqix as they do in a terminal. **Always allow**, in a permission prompt's menu, adds one there.

Two things need your permission in every mode, even Bypass Permissions: reading [another project's sessions](../sessions.md#ask-claude-about-your-other-sessions), which you can allow until you revoke it, and deleting tasks, which Claude asks about each time. In Don't Ask mode, both are denied.

## Answer Claude's questions

Claude can also ask you to choose, such as which of two layouts you want. It asks up to four questions at a time, in the chat.

![A question in the chat, How long should a gift card last, with two options, one of which Claude recommends, and Other. Under them are the buttons Skip and Next.](../../images/questions.webp)

Choose an option and click **Next**, and after the last question, **Send answers**. For an answer of your own, choose **Other**, or write it in the text box. **Skip** answers none of them and stops Claude.

In a container or on an SSH host, options don't show a preview, such as a sketch of each layout.
