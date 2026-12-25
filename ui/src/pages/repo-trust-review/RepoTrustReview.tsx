import type { Review } from '@/lib/interfaces/Review';
import { NewProjectDemo } from './components/NewProjectDemo';
import { PromptMenuDemo } from './components/PromptMenuDemo';
import { TrustCardDemo } from './components/TrustCardDemo';
import { TrustedListDemo } from './components/TrustedListDemo';

// The review of how you trust a repository on a container or SSH host once, so that its
// sessions stop asking before each worktree.
export const review: Review = {
  title: 'How do you trust a repository once, so sessions stop asking?',
  intro:
    "A session in a container starts in /workspace, but the repository is a folder inside it, such as /workspace/floqix. Before Claude makes a worktree of a repository Claude Code hasn't been told to trust, it asks, and Allow once lasts for that session only, so every new session asks again. Claude Code keeps trust per repository in its own settings on the host (hasTrustDialogAccepted in .claude.json), and has no flag or setting to give it, so the app would write it there, through the host server, the same way for containers and SSH hosts. In each demo, a session is asking: answer it, then press New session to see whether the next one asks again. I've assumed trust is per repository and per container or host, as Claude Code keeps it.",
  research: [
    {
      name: 'Claude Code',
      what: 'Its documentation says to trust a folder by setting hasTrustDialogAccepted for the repository in .claude.json. Trusting a parent folder, such as /workspace, doesn\'t cover a repository inside it, and sessions without a terminal, such as the app\'s, never save trust. Its VS Code extension asks with a dialog of its own before the first session.',
      url: 'https://code.claude.com/docs/en/permissions',
    },
    {
      name: 'VS Code',
      what: 'Workspace Trust asks once per folder, with Trust and Trust parent folder, and keeps a list under Manage Workspace Trust where you can add or remove folders. Until you trust one, it opens in Restricted Mode.',
      url: 'https://code.visualstudio.com/docs/editing/workspaces/workspace-trust',
    },
    {
      name: 'JetBrains IDEs',
      what: 'Trust project can also trust every project in its parent folder, and Settings lists the trusted locations, where you can remove them. An untrusted project opens in safe mode.',
      url: 'https://www.jetbrains.com/help/idea/project-security.html',
    },
    {
      name: 'Gemini CLI',
      what: 'Asks Trust folder, Trust parent folder or Don\'t trust, keeps the answers in a file of its own, and changes them later with /permissions. Run without a terminal in an untrusted folder, it fails rather than asking.',
      url: 'https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/trusted-folders.md',
    },
    {
      name: 'Codex CLI',
      what: 'Keeps trust_level for each project\'s exact path in its config, and skips an untrusted project\'s own config and hooks. Its documentation warns that trusting a parent covers more than you may mean.',
      url: 'https://developers.openai.com/codex/config-reference',
    },
    {
      name: 'direnv',
      what: 'direnv allow trusts a folder\'s .envrc until the file changes, then asks again, and direnv deny takes it back.',
      url: 'https://direnv.net/man/direnv.1.html',
    },
    {
      name: 'This app',
      what: "The permission card already has a menu beside Allow once for what lasts longer, with an infinity sign for from now on, as for a command in this project. The Hosts page's panel lists each container's projects.",
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'In the permission card\'s menu',
      summary: 'The card that asks gets "Trust floqix on this container" in the menu beside Allow once, where from now on already is. The app writes the trust on the host, then allows the call.',
      Demo: PromptMenuDemo,
      pros: [
        'You decide where the question comes up, knowing why it came up',
        'No new component: the menu and its infinity sign already mean "from now on"',
        'The smallest change',
      ],
      cons: [
        'Behind a chevron, so easy to miss: some will go on pressing Allow once',
        "The card doesn't explain what trusting lets the repository do beyond Claude Code's own reason",
        'Nowhere to take it back without another option',
      ],
      basis: 'This app, VS Code',
    },
    {
      letter: 'B',
      name: 'A card of its own',
      summary: 'In place of the permission card, a card that asks "Trust floqix on this container?", says what that lets it do, and has Trust floqix as its main button, beside Deny and Allow once.',
      Demo: TrustCardDemo,
      pros: ['Trusting is plain to see, and said in the app\'s words', 'Explains what you agree to, as VS Code\'s and Gemini CLI\'s dialogs do'],
      cons: [
        'A second kind of card for one kind of request',
        'A main button that trusts makes trusting the easy answer, for repositories you don\'t know too',
        'Nowhere to take it back without another option',
      ],
      basis: 'VS Code, Gemini CLI, Claude Code for VS Code',
    },
    {
      letter: 'C',
      name: 'When you add the project',
      summary: 'New project\'s last step has "Trust this repository", checked to start with, so its sessions never ask. Unchecked, they ask as they do today.',
      Demo: NewProjectDemo,
      pros: ['Sessions never stop to ask, even the first', 'You pick the folder there anyway, so you know what you trust'],
      cons: [
        "Doesn't help projects you've already added, or a repository you clone into /workspace later",
        'A box checked to start with is easy to agree to without reading',
        "Nowhere to take it back without another option",
      ],
      basis: 'JetBrains IDEs',
    },
    {
      letter: 'D',
      name: 'A list on the Hosts page',
      summary: 'The container\'s panel lists its repositories, each with Trust, or Stop trusting. The chat\'s card stays as it is.',
      Demo: TrustedListDemo,
      pros: ['One place to see and take back what\'s trusted, as VS Code and JetBrains have', 'Works for projects added before'],
      cons: ['On its own, you have to know to go there: the card that asks doesn\'t say so', 'Hosts is still behind a setting in In development'],
      basis: 'VS Code, JetBrains IDEs',
    },
  ],
  recommendation:
    "A with D: trust from the card that asks, where you meet the question, and the list on the Hosts page to see and take back what's trusted. The app keeps the list itself and writes it into Claude Code's settings on the host as each session starts, as a claude that ends can write its settings back without it. C can come later, once new projects are common.",
};
