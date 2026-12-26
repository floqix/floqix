import type { Review } from '@/lib/interfaces/Review';
import { CommandLogDemo } from './components/CommandLogDemo';
import { EveryStepNumberedDemo } from './components/EveryStepNumberedDemo';
import { NestedChecklistDemo } from './components/NestedChecklistDemo';
import { SummaryWithDetailsDemo } from './components/SummaryWithDetailsDemo';

// The review of how Add a container and Add a host show each step of setting a container or
// an SSH host up, from reaching it to installing Claude Code and signing Claude in.
export const review: Review = {
  title: 'How should setting up a container or host show each step?',
  wide: true,
  intro:
    "You connected to a container on a remote host and couldn't see that Claude Code was being installed. You asked for every step of setting up a container or an SSH host to show, each command with an indicator of its own that turns into a green check. Today Add a container and Add a host have three numbered steps, and installing Claude Code is a single grey line with a spinner inside Sign Claude in, which is easy to miss. That line covers all of Anthropic's installer, which prints almost nothing until it has finished. Every option below makes Install Claude Code a numbered step of its own, and splits it into the steps the host server can report: looking for claude, downloading the installer, downloading Claude Code and verifying its checksum (until the installer prints \"Setting up Claude Code...\"), claude install, and checking that claude runs. On a remote host, what the command does in your terminal, such as downloading the image, can't be seen until the container answers, so those rows are what the app sees from outside: the hostname resolving, the host answering, the SSH server listening, the pairing code, and the connection. A container on your local machine shows Docker's own steps, as the app runs them. The rows and their words are the same in every option: only how they're laid out differs. Every demo starts from a container on a remote host and plays by itself. Pick SSH host or Container on your local machine to see those, Fail this step to see a failure, and Try again to go on. Copy and the sign-in page don't work in this preview.",
  research: [
    {
      name: 'This app',
      what: "Add a container and Add a host already tick off numbered steps with a green check that pops in, and the line between them turns green (NumberedStep). The sign-in panel's spinner line is the app's in-progress row. Matching those keeps one look for a step that's done.",
    },
    {
      name: 'GitHub Actions',
      what: 'The closest match: a run shows each of its steps as a row with how long it took, folded by default, and opens a step that failed by itself, so you see its output without looking for it.',
      url: 'https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows/monitoring-workflows/using-workflow-run-logs',
    },
    {
      name: 'VS Code Remote - SSH',
      what: "While it installs its server on a host, it shows one progress notification, and keeps the detail in an output channel you have to open. When the install hangs, people see only \"Installing and setting up VS Code Server...\" and can't tell which step is stuck, as this issue's many reports show.",
      url: 'https://github.com/microsoft/vscode-remote-release/issues/8926',
    },
    {
      name: 'GitHub Codespaces',
      what: 'Splits creating a codespace into a few named stages, from the VM to the post-create commands, and keeps the full log apart, in a creation log you open on purpose.',
      url: 'https://docs.github.com/en/codespaces/troubleshooting/github-codespaces-logs',
    },
    {
      name: 'Coder',
      what: "Shows a workspace's startup log on request, and a build timings view of how long each step took. It lets you in while the startup script still runs, with a warning that the workspace may be incomplete.",
      url: 'https://coder.com/docs/admin/templates/troubleshooting',
    },
    {
      name: 'Netlify',
      what: "Puts a summary of a deploy right above its log, so you see where it stands at a glance, and the log is there for the detail.",
      url: 'https://docs.netlify.com/deploy/deploy-overview/',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Show progress for anything over a second, say what is happening rather than a static "Loading…", and for long waits, how far along it is, such as step 2 of 5, so people can judge how long is left.',
      url: 'https://www.nngroup.com/articles/progress-indicators/',
    },
    {
      name: "IBM's Carbon",
      what: "Its progress indicator marks steps that are done with a check, the current one as half-filled, and an error state, and prefers a vertical list. It advises against a stepper when the number of steps depends on conditions, as here, where a container on your local machine has other steps than a remote host.",
      url: 'https://carbondesignsystem.com/components/progress-indicator/usage/',
    },
    {
      name: "GitHub's Primer",
      what: "Its Timeline is a vertical list of events with a coloured badge each, and asks that each item's text say its status itself, as colour and an icon alone don't reach a screen reader.",
      url: 'https://primer.style/components/timeline',
    },
    {
      name: 'WCAG 2.1, 4.1.3',
      what: "Status messages are announced without moving the focus, and shouldn't make a screen reader too chatty: so each option announces a step as it starts and when it fails, never each line a command prints.",
      url: 'https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A row for each step, under the numbered steps',
      summary:
        "The numbered steps stay as they are, with Install Claude Code a step of its own. Under each, every step it runs has a row with its own icon, turning from a grey ring to a spinner to a green check, and what it found at the end, such as the version installed.",
      Demo: NestedChecklistDemo,
      pros: [
        'What you asked for: every step visible, each with a green check.',
        'Keeps the page you picked, so it changes the least, and the same rows can show wherever Claude Code is installed, such as a chat.',
        'A failure shows at its row, with why and Try again.',
      ],
      cons: [
        'The page grows to 11 rows under its four numbered steps, so it scrolls in a short window.',
        "Doesn't show the commands themselves, for anyone who wants to run one by hand.",
      ],
      basis: 'This app, Carbon, Primer',
    },
    {
      letter: 'B',
      name: 'Every step a numbered step',
      summary:
        'One numbered list from the address to signing in, 11 steps, each with its badge turning into a green check, under a grey heading for each part. The most literal reading of "every command a separate indicator".',
      Demo: EveryStepNumberedDemo,
      pros: [
        'Every step equally visible, numbered, with the same check as today.',
        "The number says how far along it is, which Nielsen Norman Group recommends for a long wait.",
      ],
      cons: [
        'Numbers suggest steps for you to do, but you do only two of them.',
        "The longest page: the command to run sits in step 3's part, below the fold in a short window.",
        'The numbering changes from one kind of host to another, which Carbon advises against.',
      ],
      basis: 'Your request',
    },
    {
      letter: 'C',
      name: 'One row for each numbered step, with Show steps',
      summary:
        "Each numbered step shows only the step it's running now, then how many steps it took and how long. Show steps opens every step, with the command it ran and its time, and a failure opens them by itself.",
      Demo: SummaryWithDetailsDemo,
      pros: [
        'Always says what it is doing now, in the fewest rows, so the page stays short.',
        "The detail, with the commands and their times, is a click away, and opens by itself where it's needed.",
      ],
      cons: [
        'Steps that are done fold away, so you only see every check if you open them.',
        'One more control to learn.',
      ],
      basis: 'GitHub Actions, Netlify, VS Code',
    },
    {
      letter: 'D',
      name: 'A log of every step and command',
      summary:
        'The numbered steps give way to one log of the setup, like a CI run: "Step 7 of 11" with a bar over it, then every step under a heading for its part, each with its command in mono and how long it took, and a failed one with the last of what it printed.',
      Demo: CommandLogDemo,
      pros: [
        'Shows the most: every step, the command it runs, its time, and the output of one that failed.',
        'Familiar to anyone who reads CI logs, and easy to report a problem from.',
      ],
      cons: [
        "Replaces the numbered page you picked, and the two things you do, enter the address and run the command, no longer stand out.",
        'Dense in the narrow side panel, with commands that wrap.',
      ],
      basis: 'GitHub Actions, Coder',
    },
  ],
  recommendation:
    "A. It's what you asked for, every step with its own green check, in the page you already picked, and the same rows can then show wherever Claude Code is installed, such as a chat's sign-in card. It would be worth taking two things from C and D into it: on a failure, the command and the last of what it printed, under the row that failed, and its time once a step takes more than a few seconds.",
};
