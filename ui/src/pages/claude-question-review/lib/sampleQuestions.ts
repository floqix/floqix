import type { AskedQuestion } from './interfaces/AskedQuestion';

// What every demo in the review shows: a chat where you asked for a change, Claude said
// a few choices are yours, and then asked them through AskUserQuestion, as three
// questions of the kinds it asks: one with an option it recommends, one whose options
// each come with a preview, and one where you may pick more than one.
export class SampleQuestions {
  // What you asked, and Claude answered, before, so the conversation scrolls, as a real
  // one does.
  static readonly EARLIER_MESSAGE = 'What does the line Add a host asks for hold?';
  static readonly EARLIER_REPLY = [
    "It's the line a host's setup command prints at its end, in three parts:",
    '',
    '- the user the app signs in as, `claude`;',
    "- the host's addresses, each with the port its container's SSH server is published on: its name on its own network, and the address the internet sees;",
    "- the SSH key of the container's server, which the app trusts alone there.",
    '',
    'The app tries every address at once, and signs in at whichever answers first.',
  ].join('\n');

  // What you asked for.
  static readonly MESSAGE = 'Split the line a host prints into fields I can check and change before the app connects.';

  // What Claude said before it asked.
  static readonly REPLY = "I'll split it into an address, a port and the SSH key to confirm. Before I build it, three choices are yours.";

  // What Claude says once it has your answers.
  static readonly NEXT_REPLY = 'Thanks, building it that way now.';

  static readonly QUESTIONS: AskedQuestion[] = [
    {
      header: 'IP field',
      question:
        "The line a host prints has two addresses: its name, and the address the internet sees. Once it's split into fields, what should the IP field start with?",
      multiSelect: false,
      options: [
        {
          label: 'Its name only (Recommended)',
          description: "Setup stops looking up the internet's address and prints just the host's name, which works on its own network.",
        },
        {
          label: "Internet's address only",
          description: "Setup keeps looking it up and prints only that: right for a cloud server, but at home it's the router's.",
        },
        {
          label: 'Both, one click apart',
          description: "Setup prints both. The field starts with the name, and the internet's address is a click away.",
        },
      ],
    },
    {
      header: 'Layout',
      question: 'How should the fields sit in Add a host?',
      multiSelect: false,
      options: [
        {
          label: 'Address and port in a row',
          description: 'The port beside the address, and the key under them.',
          preview: [
            'Address                   Port',
            '[ my-pc                ]  [ 2222 ]',
            '',
            'SSH key, to confirm',
            'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5…',
          ].join('\n'),
        },
        {
          label: 'One under another',
          description: 'Each field on a line of its own, the key last.',
          preview: [
            'Address',
            '[ my-pc                        ]',
            'Port',
            '[ 2222 ]',
            'SSH key, to confirm',
            'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5…',
          ].join('\n'),
        },
      ],
    },
    {
      header: 'Checks',
      question: 'What should Add host check before it adds a host?',
      multiSelect: true,
      options: [
        { label: 'It answers on the port', description: 'Something takes connections at the address and port.' },
        { label: 'SSH lets the app in', description: "The container's SSH server takes the app's key." },
        { label: 'The host server answers', description: 'It says hello in the version of the protocol the app speaks.' },
        { label: 'Claude is signed in', description: 'claude on the host has a sign-in, so sessions can start there.' },
      ],
    },
  ];
}
