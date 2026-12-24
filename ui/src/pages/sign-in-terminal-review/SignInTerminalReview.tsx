import type { Review } from '@/lib/interfaces/Review';
import { BareTerminalDemo } from './components/BareTerminalDemo';
import { GuidedTerminalDemo } from './components/GuidedTerminalDemo';
import { TerminalDialogDemo } from './components/TerminalDialogDemo';

// How the app shows Claude Code's own sign-in: claude auth login, run in the container, with
// its terminal in the app.
export const review: Review = {
  title: 'Claude Code’s own sign-in, inside Floqix',
  intro:
    'Floqix runs claude auth login in the container and shows its terminal where today’s sign-in buttons are. You open claude’s link, sign in on Claude’s page, and paste the code it gives you into the terminal. When Claude Code isn’t in the container yet, the same terminal runs Anthropic’s installer first. Each demo plays all of it, in Add a container and in a chat. The browser is a mock and nothing real runs, but the terminal’s words are the ones the installer and claude print.',
  research: [
    {
      name: 'Claude Code',
      what: 'Its docs give these same steps for a container: open the link “shown above the terminal’s paste prompt”, sign in, “then paste the code the browser shows into that prompt.”',
      url: 'https://code.claude.com/docs/en/devcontainer',
    },
    {
      name: 'Agent Client Protocol',
      what: 'How editors such as Zed run coding agents. Its draft has a sign-in like this one: the editor runs the agent’s own login command, “presents the terminal to the user and waits for the process to exit”, and takes exit status 0 as signed in.',
      url: 'https://agentclientprotocol.com/protocol/v1/draft/authentication',
    },
    {
      name: 'Zed',
      what: 'Leaves signing in to Claude itself: you run /login in the thread, then choose an API key or Claude Code.',
      url: 'https://zed.dev/docs/ai/external-agents',
    },
    {
      name: 'Docker Desktop',
      what: 'Has a terminal for each running container inside the app, in its Shell tab.',
      url: 'https://docs.docker.com/desktop/use-desktop/container/',
    },
    {
      name: 'Anthropic’s terms',
      what: 'An app may not offer a Claude login of its own, and signing in “must complete through Anthropic’s own flow”. People may sign in to the unmodified Claude Code, and no way of signing in may be taken away, so every option offers both a Claude subscription and the Console.',
      url: 'https://code.claude.com/docs/en/legal-and-compliance',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'The terminal alone',
      summary: 'The terminal takes the place of the buttons, and claude’s own words say what to do. Click the link in it, then paste the code at the prompt.',
      Demo: BareTerminalDemo,
      pros: ['Only claude’s own words, so nothing goes out of date when Anthropic changes them.', 'The least to build.'],
      cons: ['You have to know that the link can be clicked, and that the code goes at the prompt.', 'claude says it’s opening a browser. A container has none, and nothing here explains that.'],
      basis: 'the Agent Client Protocol’s terminal sign-in, and Docker Desktop’s Shell tab',
    },
    {
      letter: 'B',
      name: 'The terminal, with the next step above it',
      summary: 'The same terminal, under one line that says what to do next and one button that opens claude’s link. The code still goes in at claude’s own prompt.',
      Demo: GuidedTerminalDemo,
      pros: ['Takes no knowledge of terminals: one thing to do at a time, in plain words.', 'If claude’s words change and the line falls behind, the terminal under it still works.', 'Closest to today’s panel, which has the same line and button.'],
      cons: ['Floqix has to find the link in what claude prints.', 'One row taller than A.'],
      basis: 'today’s sign-in, and the terminal of A',
    },
    {
      letter: 'C',
      name: 'The terminal in a dialog of its own',
      summary: 'Only a button takes the place of today’s. It opens a larger terminal over the page, which closes by itself once Claude is signed in.',
      Demo: TerminalDialogDemo,
      pros: ['Room for long lines, such as an error from the installer.', 'The same dialog could later run other commands in the container, such as gh auth login.'],
      cons: ['One more press, and it covers what you were doing.', 'The installer’s output stays out of sight until you open it.', 'The most to build.'],
      basis: 'the integrated terminals of VS Code and Docker Desktop',
    },
  ],
  recommendation:
    'B. It’s the real terminal inside Floqix, and it still tells someone who has never used one what to do. In all three, you paste a code, where today the browser comes back to Floqix by itself. That return only works because Floqix passes the code on to claude, and Anthropic’s terms don’t say whether an app may. Here you give the code to claude yourself, and Floqix only carries what you type, as any terminal does. That’s the closest fit to the terms, though they don’t name this case either.',
};
