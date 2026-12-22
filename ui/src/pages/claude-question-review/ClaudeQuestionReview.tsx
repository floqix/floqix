import type { Review } from '@/lib/interfaces/Review';
import { ConversationCardDemo } from './components/ConversationCardDemo';
import { ConversationFormDemo } from './components/conversation-form-demo/ConversationFormDemo';
import { QuickRepliesDemo } from './components/quick-replies-demo/QuickRepliesDemo';
import { TextBoxCardDemo } from './components/TextBoxCardDemo';

// The design review of how the chat shows a question Claude asks you through Claude
// Code's AskUserQuestion tool (see src/pages/CLAUDE.md).
export const review: Review = {
  title: 'Showing a question Claude asks you',
  intro:
    "Claude Code gives Claude a tool, AskUserQuestion, for asking you something with choices: up to four questions at once, each with a short header, two to four options with a line on what each means, sometimes a preview of each, such as a mockup or a piece of code, and whether you may pick more than one. You can always answer in your own words instead. The app turns every such question down today, so the chat shows a failed step and Claude asks again in its reply. Each option below shows the same three questions, one with an option Claude recommends, one whose options have previews, and one where you may pick more than one, and what stays in the conversation once you've answered. Your answers go back to Claude as the tool's answer, and Skip tells Claude you'd rather not answer, which stops it, as Deny does on a permission request. Claude Code sends previews only to an app that asks for them, so they could come later. Whichever you pick, the sidebar's mark and the notification for a session that needs you come as they do for a permission request.",
  research: [
    {
      name: 'Claude Code, in a terminal',
      what: 'You pick an option, or type an answer of your own in its Other row, and Escape cancels the questions.',
      url: 'https://code.claude.com/docs/en/tools-reference#askuserquestion-tool-behavior',
    },
    {
      name: 'Claude Code for VS Code',
      what: "Asks in a question card in the chat panel, with an option's preview beside or under the options. Once you've answered, a Questions row in the conversation shows each question with your picks.",
      url: 'https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md',
    },
    {
      name: 'Claude apps',
      what: "Claude's interactive inputs, a choice, several picks or a ranking, show at the bottom of the chat, and you can still type a response instead.",
      url: 'https://support.claude.com/en/articles/13641943-visual-and-interactive-content',
    },
    {
      name: 'Claude Agent SDK',
      what: "An app answers with each question's text and the label you picked, several labels where you picked several, or what you typed. It can also tell Claude you skipped a question or replied in the chat. Previews come only to an app that asks for them, as Markdown or HTML.",
      url: 'https://code.claude.com/docs/en/agent-sdk/user-input#handle-clarifying-questions',
    },
    {
      name: 'OpenAI Codex CLI',
      what: 'Its questions take the place of the message box, "Question 1/2 (2 unanswered)", with numbered options and a "None of the above" row: a number picks, Enter sends, and Escape stops the turn. The conversation keeps "Questions 1/2 answered", with each answer.',
      url: 'https://github.com/openai/codex/tree/main/codex-rs/tui/src/bottom_pane/request_user_input',
    },
    {
      name: 'Gemini CLI',
      what: 'With several questions, a strip of their headers runs across the top, ending in a Review tab that warns of any left unanswered. Each question ends in a row for a value of your own.',
      url: 'https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/ui/components/__snapshots__/AskUserDialog.test.tsx.snap',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: 'Asks in the chat, one question at a time in a carousel, with picks, typed answers and the answer it recommends highlighted: a number picks, Alt+N and Alt+P move between questions, and Escape skips the rest.',
      url: 'https://code.visualstudio.com/updates/v1_109',
    },
    {
      name: 'Cursor',
      what: 'Its agent asks in an interactive UI in any chat, and goes on reading files and making edits while it waits for your answer.',
      url: 'https://cursor.com/changelog/2-4',
    },
    {
      name: 'Cline',
      what: 'Asks in the conversation, with the options as buttons under the question: a click sends the option as your message, and the button you picked stays highlighted.',
      url: 'https://github.com/cline/cline/blob/main/apps/vscode/webview-ui/src/components/chat/OptionsButtons.tsx',
    },
    {
      name: 'Roo Code',
      what: 'Its suggested answers are buttons right under the question: a click sends one, and Shift-click puts it in the message box to change first.',
      url: 'https://roocodeinc.github.io/Roo-Code/features/suggested-responses',
    },
    {
      name: 'Slack',
      what: "A message can hold buttons, menus, checkboxes and radio buttons, and once you've answered, the app can replace the message with what you picked.",
      url: 'https://docs.slack.dev/reference/block-kit/blocks/actions-block',
    },
    {
      name: 'Messenger',
      what: 'Quick replies sit over the message box, and a tap takes them away and posts your pick as your own message.',
      url: 'https://developers.facebook.com/docs/messenger-platform/send-messages/quick-replies',
    },
    {
      name: 'Model Context Protocol',
      what: "When a tool asks you to fill in a form, the app must say who's asking, let you review your answers before they go, and let you decline or cancel.",
      url: 'https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation',
    },
  ],
  options: [
    {
      letter: 'A',
      name: "A card in the text box's place, a question at a time",
      summary:
        "The questions take the text box's place, in the card a permission request comes in, one at a time: each question's header is a chip across the card's top, ticked once it has an answer, and a click on one goes back to it. Options are rows with a radio button, or a checkbox where you may pick more than one, and a preview shows beside them. Number keys pick, Enter goes on, and Escape skips. Once sent, the text box is back, and the conversation keeps a grey line, Answered 3 questions, that opens onto your answers.",
      Demo: TextBoxCardDemo,
      pros: [
        'Where the chat already asks you things: a permission request comes in the same card and place, so whatever Claude waits on, you find it there.',
        'One question at a time keeps the card short, with room for a preview beside the options.',
        'Quick with the keyboard, as in Codex and Claude Code in a terminal: a number picks, Enter goes on, Escape skips.',
      ],
      cons: [
        'The text box is gone while Claude asks: to say something else, you pick Other, or skip.',
        'Four options with a preview make a tall card, which covers more of the conversation.',
        'Once sent, your answers fold away under one grey line.',
      ],
      basis: "OpenAI Codex CLI's questions in the message box's place, Gemini CLI's strip of headers, Claude Code in a terminal",
    },
    {
      letter: 'B',
      name: 'A card in the conversation, a question at a time',
      summary:
        "A's card, in the conversation where Claude asked, with the text box left as it is under it: what you send from the text box goes to Claude in place of your answers, as a reply in the chat. Number keys pick and Enter goes on once you've clicked into the card. Once sent, the card gives its place to A's grey line that opens onto your answers.",
      Demo: ConversationCardDemo,
      pros: [
        "Claude Code's own extension for VS Code asks this way, so it's familiar to anyone who has used it.",
        'The text box stays: you can answer in your own words, or say something else, without skipping.',
        'The question sits under what Claude said about it, where you were reading.',
      ],
      cons: [
        'Two places to answer, the card and the text box, which can leave you unsure which one Claude reads.',
        'Two places Claude waits on you: a permission request still comes in the text box, a question in the conversation.',
        "Scrolled away from it, it's easy to miss that Claude waits on you.",
      ],
      basis: "Claude Code for VS Code's question card, GitHub Copilot's questions in the chat",
    },
    {
      letter: 'C',
      name: 'All at once, in the conversation',
      summary:
        "The questions come in the conversation, where Claude asked them, all at once, in a white card: each under its header, with its options as rows, and at the card's foot how many have an answer, Skip and Send answers. The text box stays as it is under the conversation, and what you send from it goes to Claude in place of your answers. Once sent, the card stays where it is, folded to each header with your answer beside it.",
      Demo: ConversationFormDemo,
      pros: [
        'Every question on one card, to answer in any order and see how one bears on another.',
        'The questions and your answers stay in the conversation, where Claude asked them, for reading back.',
        'The text box is never taken away: anything you write there answers Claude in your own words.',
      ],
      cons: [
        'Three questions with their options are taller than the chat, so you scroll through them to answer.',
        'Two places to answer, the card and the text box, as in B.',
        'No keys to pick with: the mouse, or Tab and the arrow keys, as in any form.',
      ],
      basis: "Cline's options in the conversation, Slack's buttons in a message",
    },
    {
      letter: 'D',
      name: 'One at a time, with choices over the text box',
      summary:
        "Claude asks one question at a time in the conversation, under its header, and its options sit as chips over the text box, as quick replies do in a messaging app: a click answers and the next question comes, or, where you may pick more than one, picks, then Done. What an option means shows under the chips for the one you point at, and a preview over them. Typing in the text box answers the question in your own words. Each answer goes into the conversation as a message of yours.",
      Demo: QuickRepliesDemo,
      pros: [
        'Reads as a conversation: Claude asks, you answer, as in a messaging app.',
        'One click answers, and the text box is always there for an answer of your own.',
        'Each answer stays in the conversation as your own message, under its question.',
      ],
      cons: [
        'What each option means shows only for the one you point at.',
        'Long labels or four options wrap the chips onto more rows over the text box.',
        "An answer can't be changed once the next question has come.",
      ],
      basis: "Messenger's quick replies, Roo Code's suggested answers, the Claude apps' inputs at the bottom of the chat",
    },
  ],
  recommendation:
    "A. It asks where the chat already asks you to allow or deny something, in the same card, so whatever Claude waits on, you find it in the text box's place, and Escape, the sidebar's mark and the notification work as they do there. One question at a time keeps the card short enough to leave the conversation in view, with room for a preview, and the keys make it quick, as in Codex and Claude Code in a terminal. If you'd rather keep the text box free while Claude asks, as Claude Code for VS Code does, B is the same card in the conversation.",
  wide: true,
};
