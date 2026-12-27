# QuestionStep

The questions Claude asks you with choices (Claude Code's AskUserQuestion), up to four at a time, in a card in the conversation where Claude asked them. The text box stays under the conversation, and what you send from it answers them in your own words. Once they're over, a grey line stays in their place, "Answered 3 questions", which opens onto each question with your answer, or "Skipped 3 questions"; or, when you answered in your own words, a line that says so, with what you wrote under it as a message of yours.

- From a design review, the user picked the card in the conversation, one question at a time, as Claude Code's extension for VS Code asks them, over a card in the text box's place, a form of all the questions at once, and choices over the text box.
- The card asks one question at a time, each question's header a chip across its top, ticked once it has an answer, which a click goes back to. An option is a row with a radio button, or a checkbox where you may pick more than one, and the one Claude recommends has a grey Recommended tag. Every question ends in Other, which opens a field for an answer of your own. Where Claude gives previews, such as a mockup of a layout, the preview of the option pointed at shows beside the options, or under them in a narrow window, as plain text in mono, as Claude Code shows one in a terminal.
- Once you've clicked into the card, a number key picks that option, Enter goes on, and Escape skips. Skip tells Claude you'd rather not answer and stops it, as Deny does on a permission prompt.
- While Claude waits on your answer, the row under the conversation says "Waiting for your answer", and the sidebar's indicator and the notification say the session needs you, as for a permission prompt: "Session 3 has a question for you".
- While your answer waits for the session's turn to run (see "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`), the answered line shows already.
- The answered line stays in view once Claude has answered, rather than folding under "Worked for", as each file Claude changed does.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `answered.png`: once answered, a line that opens onto the answers.
- `asking.png`: Claude's questions asked in the conversation, the first of three.
