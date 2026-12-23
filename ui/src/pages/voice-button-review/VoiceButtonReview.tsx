import type { Review } from '@/lib/interfaces/Review';
import { LiveWordsDemo } from './components/LiveWordsDemo';
import { OneButtonDemo } from './components/OneButtonDemo';
import { RecordingBarDemo } from './components/recording-bar-demo/RecordingBarDemo';

// The design review of speaking a prompt instead of typing it: the button that turns the
// microphone on, and where your words show (see src/pages/CLAUDE.md).
export const review: Review = {
  title: 'Speaking a prompt instead of typing it',
  intro:
    "A microphone under the text box turns what you say into text for Claude. In every option, one click turns it on and another turns it off, your words go in at the cursor and stay yours to edit, and nothing is sent until you send it. While it's on, something moves with your voice, so you can see that it hears you, and Escape takes back what you just said without stopping Claude. The options differ in where you see your words, and in which button is the microphone. The tabs over each demo show the harder cases, and First time takes it that a speech model on this computer writes down what you say, which is still for you to decide. A sample sentence plays in place of your voice: the demos never turn your microphone on.",
  research: [
    {
      name: 'Claude Code for VS Code',
      what: 'A microphone in the message box. What you say stays in the box to send yourself. It stops after 60 seconds without words, and keeps the ones it heard.',
      url: 'https://code.claude.com/docs/en/voice-dictation',
    },
    {
      name: 'Claude Code in a terminal',
      what: "Hold Space and speak. Your words show as you speak, dimmed until they're final, and go in at the cursor. Esc takes them back, and doesn't interrupt Claude in the same press.",
      url: 'https://code.claude.com/docs/en/voice-dictation',
    },
    {
      name: 'Claude on a computer',
      what: "You press the mic, speak, and send when you're ready.",
      url: 'https://academy.claude.com/tutorials/how-to-choose-between-voice-mode-and-dictation',
    },
    {
      name: 'VS Code',
      what: 'A microphone in the chat box starts it, and pressing it again stops it and keeps the text, without sending it. Escape takes the text back. Words show as you speak, unless a setting hides them. The speech model downloads the first time, and then runs on your computer.',
      url: 'https://code.visualstudio.com/docs/configure/accessibility/voice',
    },
    {
      name: 'ChatGPT',
      what: 'Dictating takes the whole message box: a waveform while you speak, with a button to cancel and one to confirm.',
      url: 'https://aiuxplayground.com/gallery/chatgpt-dictation-mode',
    },
    {
      name: 'ChatGPT since November 2026',
      what: "Words show as you speak, where they used to come only once you'd stopped. A click on the waveform hides them or shows them again.",
      url: 'https://www.digitaltrends.com/computing/chatgpt-now-supports-live-dictation-openai-removes-the-10-minute-recording-limit/',
    },
    {
      name: 'Cursor in 2025',
      what: "The microphone turned into the send button once the box had text or files in it. People reported it as a fault, as they couldn't add to what they'd said.",
      url: 'https://forum.cursor.com/t/the-voice-function-of-the-cursor-has-interaction-defects/141683',
    },
    {
      name: 'Cursor in 2026',
      what: 'Words show as you speak. One person asks for a way to hide them until you stop, as text that jumps about pulls their mind off what they want to say.',
      url: 'https://forum.cursor.com/t/option-to-disable-live-interim-voice-transcript-waveform-only-while-speaking/173528',
    },
    {
      name: "ChatGPT's phone app in 2025",
      what: 'It began to send what you said without showing it first, and people asked for the old way back, to read and correct it before it went.',
      url: 'https://community.openai.com/t/voice-dictation-no-longer-shows-transcribed-text-before-sending-major-usability-regression/1177339',
    },
    {
      name: 'Google Research',
      what: 'In a study of live captions with 123 people, the more the text flickered as it corrected itself, the worse they found it, and steadying it helped.',
      url: 'https://research.google/blog/modeling-and-improving-text-stability-in-live-captions/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Your words in the box as you speak',
      summary:
        "The microphone sits beside the send button, whatever is in the box. While it's on, it's blue, with a ring that moves with your voice, and your words show in the box as you speak, grey while they may still change and near-black once they've settled. Click it again when you're done, or just send.",
      Demo: LiveWordsDemo,
      pros: [
        "You see at once whether it heard you right, and can stop as soon as it hasn't.",
        "It's always there: with text or files in the box, to add to them, and while Claude works, to queue a message.",
        'Nothing in the box changes place. Only the microphone turns blue.',
      ],
      cons: [
        'Words you just said can change as you read them, which some people find distracting.',
        'The most to build, and the most work for the computer, as it goes over what you said again and again while you speak.',
        'One more button in a row that is already full in a narrow window.',
      ],
      basis: "Claude Code in a terminal and VS Code's own dictation",
    },
    {
      letter: 'B',
      name: 'A recording bar, and your words once you stop',
      summary:
        'The same microphone, but while you speak, the row under your text turns into a bar with the waveform of your voice, the time, an ✕ and a ✓. The ✓ puts everything you said in the box at once, and the ✕ throws it away.',
      Demo: RecordingBarDemo,
      pros: [
        'Calm: there is nothing to read while you think about what to say.',
        'The ✕ and the ✓ say plainly how to give up and how to finish.',
        'Less to build, and less work for the computer, as what you said is worked out once, from all of it.',
      ],
      cons: [
        'You find out whether it heard you right only at the end, after a wait that grows with how long you spoke.',
        'The model, effort and permission pickers are gone while you speak.',
      ],
      basis: 'ChatGPT before November 2026',
    },
    {
      letter: 'C',
      name: 'One button: the microphone until there is something to send',
      summary:
        "No new button. While the box is empty, the send button is the microphone, and once you've spoken or typed, it's the arrow again. Your words show as you speak, as in A.",
      Demo: OneButtonDemo,
      pros: [
        'Adds nothing to the row.',
        'Speaking, stopping and sending all happen in one spot.',
        'Gives the send button something to do while the box is empty, when it is greyed out today.',
      ],
      cons: [
        "It goes away when you may want it most: with text or files in the box, so you can't add to what you said, and while Claude works, when the button is Stop.",
        'A click too many at the end sends what you said before you have read it.',
        'One more thing for that button to be, which already sends, queues, steers, stops and saves an edit.',
      ],
      basis: 'Cursor in 2025, where people reported it as a fault',
    },
  ],
  recommendation:
    "A. You see right away whether it heard you, the microphone is there whenever you want it, and nothing else in the box moves. It's how Claude Code in a terminal and VS Code work, so it will feel familiar. If words that change as you speak would bother you, B is the calmer choice, and as the two share everything but the bar, hiding the words could also be a setting later, as in VS Code. C saves a button, but takes the microphone away just when you want to add to what you said, or to queue something while Claude works.",
  wide: true,
};
