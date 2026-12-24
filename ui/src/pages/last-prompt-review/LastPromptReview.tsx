import type { Review } from '@/lib/interfaces/Review';
import { BubbleDemo } from './components/BubbleDemo';
import { LineDemo } from './components/LineDemo';
import { StepsDemo } from './components/StepsDemo';
import { TextBoxDemo } from './components/TextBoxDemo';

// How a chat keeps your last prompt in view once it has scrolled away, and takes you to it
// and on to the ones before.
export const review: Review = {
  title: 'Keeping your last prompt in view',
  intro:
    'A long reply scrolls the prompt it answers out of view. Every option here keeps that prompt in view on one line and works as you asked: click it and the chat goes to that prompt, and the one before it takes its place, so clicking again walks you up through the chat. They differ in where the prompt shows and what it looks like. The first three use the strip above the conversation, which is empty today but for the side panel’s button, so they cover none of the reply. The demos run the app’s own chat on a sample conversation.',
  research: [
    {
      name: 'Claude Code',
      what: 'In its fullscreen mode, “a dim header row at the top of the conversation shows the most recent prompt that has scrolled above the view. Click the row to jump to that prompt.”',
      url: 'https://code.claude.com/docs/en/fullscreen',
    },
    {
      name: 'A user’s report on that row',
      what: 'After a click, it “hid until you scrolled again”. So it takes you to one prompt, but doesn’t lead on to the one before, as you asked for.',
      url: 'https://github.com/anthropics/claude-code/issues/91024',
    },
    {
      name: 'Claude Code for VS Code',
      what: 'Your whole message sticks to the top at its full height. A user reported that a tall one hides the reply behind it.',
      url: 'https://github.com/anthropics/claude-code/issues/49114',
    },
    {
      name: 'Cursor',
      what: 'Its pinned prompt is drawn over the reply. A user reported that it hides the first one to three lines, and asked for it to have room of its own or fold to a single line.',
      url: 'https://forum.cursor.com/t/sticky-prompt-header-in-the-chat-pane-covers-the-first-lines-of-the-agents-response/171666',
    },
    {
      name: 'Cursor’s newer layout',
      what: 'Shows prompts as bubbles on the right, as Floqix does, and doesn’t pin them. Its staff say “we’ve heard from others who miss it too”.',
      url: 'https://forum.cursor.com/t/sticky-prompts-in-agents-window-chat/180364',
    },
    {
      name: 'Telegram',
      what: 'A bar at the top of a chat shows a pinned message. With several, you “tap the top bar to jump between them”, the closest match to going from one prompt to the next.',
      url: 'https://telegram.org/blog/pinned-messages-locations-playlists',
    },
    {
      name: 'Warp',
      what: 'Pins the command whose output you’re reading to the top of the terminal, and a click goes to it.',
      url: 'https://docs.warp.dev/terminal/blocks/sticky-command-header',
    },
    {
      name: 'A request to Claude Code',
      what: 'Wants the last prompt “directly above the input box”, to see what you asked without scrolling up.',
      url: 'https://github.com/anthropics/claude-code/issues/36787',
    },
    {
      name: 'A later request',
      what: 'Says a line that only ever shows the last prompt doesn’t help while you read older replies, so it should show the prompt whose reply is in view.',
      url: 'https://github.com/anthropics/claude-code/issues/75845',
    },
    {
      name: 'The most backed request',
      what: 'With 38 reactions, asks for keys that go to your previous and your next message in Claude’s desktop and web apps.',
      url: 'https://github.com/anthropics/claude-code/issues/70678',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Keep a header that stays in view small and opaque, and move it as little as you can.',
      url: 'https://www.nngroup.com/articles/sticky-headers/',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'Quiet line above the chat',
      summary: 'The prompt in small grey text after an up arrow, across the strip, in line with the replies.',
      Demo: LineDemo,
      pros: [
        'The quietest: easy to ignore until you want it.',
        'Shows the most of a long prompt, as it has the whole width.',
        'The smallest to build.',
      ],
      cons: [
        'Doesn’t look like your message. At the top left, it can pass for the chat’s title.',
        'The prompt changes from a bubble on the right to grey text on the left, so it takes a moment to connect the two.',
      ],
      basis: 'Claude Code’s fullscreen mode, and Warp',
    },
    {
      letter: 'B',
      name: 'Your bubble stays at the top',
      summary:
        'Your message’s own bubble scrolls up into the strip and stays there, rolled up to its first line, until the next one pushes it out. Click it, and it unrolls back into its place while the one before comes in behind it.',
      Demo: BubbleDemo,
      pros: [
        'You know it’s your prompt at a glance: same bubble, same side.',
        'You watch it go back to its place, so you see where the click took you.',
        'Moves only as the chat scrolls, so nothing slides about by itself.',
      ],
      cons: [
        'Stronger than grey text, and there’s nearly always a bubble at the top.',
        'Shows less of a long prompt than A, as a bubble is at most 560px wide.',
        'More to build than A, such as rolling up long messages and ones with files.',
      ],
      basis: 'Claude Code for VS Code, but on one line and out of the reply’s way',
    },
    {
      letter: 'C',
      name: 'Line with arrows',
      summary: 'The line from A, with which prompt it is, such as “5 of 6”, and arrows to go up and down through them.',
      Demo: StepsDemo,
      pros: [
        'Goes down again one prompt at a time, where the others only go up, or all the way to the end.',
        'Says how far up the chat you are.',
      ],
      cons: [
        'The up arrow does what a click on the prompt already does.',
        'The ticks at the right edge already show where you are and go to any prompt.',
        'The busiest, and its arrows stay even with no prompt above to show.',
      ],
      basis: 'Telegram’s bar, and the request to go both ways',
    },
    {
      letter: 'D',
      name: 'On top of the text box',
      summary: 'The prompt on a line at the top of the text box, where you look as a reply comes in and as you type the next message.',
      Demo: TextBoxDemo,
      pros: ['Close to the newest text and to where you type.', 'Leaves the top of the chat as it is.'],
      cons: [
        'Takes 36px from the conversation, and the text box changes height as the line comes and goes.',
        'Easy to take for a queued message, which this app shows there, or for one you’re replying to, as other chat apps do.',
        'Far from the prompt it takes you to, which comes in at the top.',
      ],
      basis: 'the request for the last prompt above Claude Code’s input box',
    },
  ],
  recommendation:
    'B. The complaints elsewhere are about a pinned prompt that’s too tall or covers the reply. One line in the empty strip avoids both, and your own bubble needs no label to say whose words they are. It also shows best what you described: click it, watch it go back to its place, and the one before is there. If you’d rather have the top of the chat quieter, A does the same in grey text, for less work.',
};
