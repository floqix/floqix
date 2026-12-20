import type { Review } from '@/lib/interfaces/Review';
import { SkillsDemo } from './components/SkillsDemo';

// How the Skills page keeps the skills that come with Floqix hidden until you ask for
// them, and what to call them.
export const review: Review = {
  title: 'Skills that come with Floqix: hidden until you ask, and what to call them',
  intro:
    "As you asked, the Skills page lists only your skills at first, and the ones that come with Floqix show once you ask for them. The options differ in what you click to show them. Once they show, they're the same in each: after your skills, under their own heading, and in a skill's details Remove is greyed out and says why. The switch over each demo tries the words for them, System, Built-in, Bundled, From Floqix or Harness, and changes every demo at once. The skills are made up.",
  research: [
    {
      name: 'Claude Code',
      what: 'Its /skills list leaves out the skills it comes with, its "bundled skills", with no way to show them there: its commands reference lists them instead, marked Skill, and settings can only turn them off.',
      url: 'https://code.claude.com/docs/en/skills',
    },
    {
      name: 'Codex',
      what: 'Labels the skills it ships System: "Bundled with Codex by OpenAI".',
      url: 'https://learn.chatgpt.com/docs/build-skills',
    },
    {
      name: 'VS Code',
      what: "Its list of installed extensions leaves out the ones that come with it, until Built-in, in the list's filter menu, shows them, grouped by kind. They can be turned off, but not uninstalled.",
      url: 'https://code.visualstudio.com/docs/configure/extensions/extension-marketplace',
    },
    {
      name: "VS Code's agent skills",
      what: 'The skills it comes with are "Built-in skills": "No installation is needed".',
      url: 'https://code.visualstudio.com/docs/copilot/customization/agent-skills',
    },
    {
      name: 'Android',
      what: 'Settings → Apps hides the system apps until Show system, in its ⋮ menu, which then reads Hide system.',
      url: 'https://android.googlesource.com/platform/packages/apps/Settings/+/refs/heads/main/res/menu/manage_apps.xml',
    },
    {
      name: 'Gmail',
      what: 'Keeps the labels you use less, such as All Mail and Trash, under More at the bottom of its list of labels.',
      url: 'https://support.google.com/mail/answer/9259770?hl=en',
    },
    {
      name: 'WordPress',
      what: 'Leaves its must-use plugins out of the list of plugins, behind a Must-Use (N) link at its top, and they can\'t be turned off.',
      url: 'https://developer.wordpress.org/advanced-administration/plugins/mu-plugins/',
    },
    {
      name: 'Windows File Explorer',
      what: 'View → Show → Hidden items shows hidden files, and "Hide protected operating system files (Recommended)" keeps Windows\' own hidden even then.',
      url: 'https://support.microsoft.com/en-us/windows/view-hidden-files-and-folders-in-windows-97fbc472-c603-9d90-91d0-1166d1d9f4b5',
    },
    {
      name: 'Docker Desktop and pgAdmin',
      what: 'Each has a setting, off at first, that shows what it hides: "Show system containers (advanced)" in Docker\'s settings, and "Show system objects?" in pgAdmin\'s preferences.',
      url: 'https://docs.docker.com/desktop/settings-and-maintenance/settings/',
    },
    {
      name: 'Chrome',
      what: "The extensions that are part of Chrome itself don't show on its extensions page at all, and can't be turned off.",
      url: 'https://chromium.googlesource.com/chromium/src/+/main/extensions/docs/component_extensions.md',
    },
    {
      name: 'Harness, as a word',
      what: 'An engineering word for what runs an agent, as Anthropic and OpenAI use it, with no app putting it in front of its users: VS Code explains agent harnesses in its docs, but its picker for one says Session Target.',
      url: 'https://code.visualstudio.com/docs/agents/agent-harnesses',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Progressive disclosure: put what\'s rarely used a level away, but make it "obvious how users progress" to it, and label the way there "in a way that sets clear expectations".',
      url: 'https://www.nngroup.com/articles/progressive-disclosure/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A row in a ⋯ menu',
      summary:
        "A ⋯ beside the search opens a menu with one row under Show, naming them, with a check while they show. Nothing else on the page says they're there.",
      Demo: () => <SkillsDemo reveal="menu" />,
      pros: [
        'Until you ask, the page is exactly as it is now.',
        "A menu is where view options usually go, as Android's Show system does, and there's room in it for more.",
      ],
      cons: [
        "Nothing on the page says they exist: you'd have to open the menu to find out.",
        "A search doesn't find them while they're hidden.",
        'A menu with one row in it, for now.',
      ],
      basis: "Android's Show system, and VS Code's filter menu",
    },
    {
      letter: 'B',
      name: 'A line at the end of your skills',
      summary:
        'Under your skills, a quiet line says how many there are, such as "2 system skills", with the chevron the sidebar folds its lists with. A click unfolds them under it, and another folds them away.',
      Demo: () => <SkillsDemo reveal="line" />,
      pros: [
        "Says they're there without showing them, and shows them right where they'd be: the obvious way there that progressive disclosure asks for.",
        "The same chevron as the sidebar's Sessions and Projects, so it reads as something that folds.",
        'A search finds them too: the line counts the ones it matches.',
      ],
      cons: ['One more line on the page, always.'],
      basis: "Gmail's More, and the sidebar's own headings, in this app",
    },
    {
      letter: 'C',
      name: 'A checkbox beside the search',
      summary: 'A "Show system" checkbox in the page\'s header, off at first. Ticked, they show after your skills, under their heading.',
      Demo: () => <SkillsDemo reveal="checkbox" />,
      pros: ['Always in view, and says what it does.', 'One click either way.'],
      cons: [
        'A control in the header for what most people never need.',
        'Reads as a filter by where skills are, which you asked the page not to have.',
        "A search doesn't find them while they're hidden.",
      ],
      basis: "File Explorer's Hidden items",
    },
    {
      letter: 'D',
      name: 'A setting in Settings',
      summary:
        "The Skills page says nothing of them until a checkbox on a Skills tab in Settings turns them on. Here it's drawn over the page.",
      Demo: () => <SkillsDemo reveal="settings" />,
      pros: ['The Skills page stays as it is for everyone.', 'Where you look for something most people never change.'],
      cons: [
        'Hard to find: nothing on the Skills page says they exist.',
        'Settings gets a tab for one checkbox.',
        "A search doesn't find them while they're hidden.",
      ],
      basis: 'Docker Desktop and pgAdmin',
    },
  ],
  recommendation:
    "B, and call them System skills. B keeps them out of the way but says they're there, in one line right where they'd be, as Gmail keeps the labels you use less under More, and as Nielsen Norman Group advises for whatever you hide: an obvious way to it, labelled with what's there. It's also the one option whose search still finds them. System is what Codex calls the skills it ships, and the word Android, Docker and pgAdmin use for what they hide until you ask: part of how the app works, not yours to manage. Built-in is the plainest second choice, and VS Code's word for its own skills. Bundled is Claude Code's, but reads as packaging; Harness is a word no app puts in front of its users; and From Floqix says who made them, but not that they're any different from yours.",
  wide: true,
};
