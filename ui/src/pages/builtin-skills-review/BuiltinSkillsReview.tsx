import type { Review } from '@/lib/interfaces/Review';
import { SkillsDemo } from './components/SkillsDemo';

// How the Skills page shows the skills that come with Floqix, which you can read but not
// remove.
export const review: Review = {
  title: 'Skills that come with Floqix, on the Skills page',
  intro:
    "Every session now has the skills in Floqix's own plugin. The Skills page will list them with yours, so you can open one and read it, but as they come with the app, you can't remove them: in their details, Remove is greyed out, and pointing at it says why. The page has no Edit for any skill, so nothing else needs greying out, and Show in folder still opens a skill's folder. The options differ only in how the list shows which skills come with Floqix; each demo opens on one, and its details are the same in each. Click a row to open its details, and try the search. The skills are made up.",
  research: [
    {
      name: 'Obsidian',
      what: 'Settings lists its Core plugins, "built-in plugins that come with Obsidian", in a section of their own, apart from Community plugins. A core plugin has only a switch to turn it on or off, where a community plugin also has a trash icon to uninstall it.',
      url: 'https://obsidian.md/help/settings',
    },
    {
      name: 'IntelliJ IDEA',
      what: 'Settings → Plugins keeps its Bundled plugins, "included with IntelliJ IDEA by default", apart from the ones you install. You can turn most of them off, but "you cannot uninstall bundled plugins".',
      url: 'https://www.jetbrains.com/help/idea/managing-plugins.html',
    },
    {
      name: 'VS Code',
      what: 'The extensions that come with VS Code are listed under the @builtin filter, and VS Code says they "cannot be uninstalled, only disabled, and can be re-enabled at any time."',
      url: 'https://code.visualstudio.com/docs/nodejs/working-with-javascript#_disable-javascript-support',
    },
    {
      name: 'Claude',
      what: "Anthropic's skills and the ones you upload share one list, each with a switch, and the help says how to delete only the ones you uploaded. On Team and Enterprise plans, a skill the organization provides shows a team indicator.",
      url: 'https://support.claude.com/en/articles/12512180-use-skills-in-claude',
    },
    {
      name: "Claude's skill directory",
      what: 'A skill installed from it is "view-only. You can use them, but you can\'t edit their contents", and you "can\'t remove a skill that\'s part of an installed plugin".',
      url: 'https://claude.com/docs/skills/overview',
    },
    {
      name: 'Claude Code',
      what: "A plugin's skills are named after the plugin, /plugin-name:skill-name, as Claude knows Floqix's: floqix:file-links. Its /skills list won't change whether a plugin's skills show.",
      url: 'https://code.claude.com/docs/en/skills',
    },
    {
      name: 'macOS Font Book',
      what: "It won't remove or turn off a system font: select one, and its Disable button and Disable command are dimmed.",
      url: 'https://support.apple.com/guide/font-book/remove-or-disable-fonts-fntb2bcb512d/9.0/mac/10.14',
    },
    {
      name: 'Excel',
      what: 'Table styles you make sit in a Custom section of the gallery, apart from the built-in ones, and "you can delete only custom table styles".',
      url: 'https://support.microsoft.com/en-us/excel/format-an-excel-table',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Only the details say so',
      summary:
        "The rows stay as they are, as you asked: a row doesn't say where its skill is. A skill that comes with Floqix sits in the list A to Z with yours, and its details say Comes with Floqix where Personal or a project's name goes.",
      Demo: () => <SkillsDemo look="details" />,
      pros: [
        "Keeps the rows as you asked for them: no row says where its skill is.",
        'Nothing new in the list: the page looks as it does now.',
      ],
      cons: [
        "You can't tell which skills come with Floqix until you open one.",
        'You find out Remove is unavailable only once a skill is open.',
      ],
      basis: "Claude's own skills list, where Anthropic's skills and yours share one list",
    },
    {
      letter: 'B',
      name: "Built-in at the row's end",
      summary:
        "One list A to Z, as now, but a skill that comes with Floqix says Built-in at its row's right end, in the faint grey the + menu says Always on in.",
      Demo: () => <SkillsDemo look="tag" />,
      pros: [
        "You see at a glance which skills come with the app, and so which you can't remove.",
        "The same kind of mark, in the same place and grey, as the + menu's Always on.",
        'One list, so the order and the search stay as they are.',
      ],
      cons: [
        'A row now says something about where its skill comes from, which you asked rows not to do.',
        'A word on each such row: with many, the list gets busier.',
      ],
      basis: "the + menu's Always on, in this app, and Claude's team indicator on skills an organization provides",
    },
    {
      letter: 'C',
      name: 'A section of their own',
      summary:
        'Your skills first, under Your skills, then a Built-in section, with a line saying they come with Floqix and Claude has them in every session. Each section is A to Z, and a search shows only the sections it finds something in.',
      Demo: () => <SkillsDemo look="section" />,
      pros: [
        'The difference is said once, in a heading, rather than on every row.',
        'Room under the heading to say what built-in means.',
        'Holds up if Floqix comes with many skills.',
      ],
      cons: [
        "Two headings for what's a short list today.",
        'Close to a filter by where skills are, which you asked the page not to have.',
      ],
      basis: 'Obsidian, IntelliJ IDEA, VS Code and Excel',
    },
    {
      letter: 'D',
      name: 'Their names as Claude knows them',
      summary:
        'One list, with a skill that comes with Floqix named as you call it in a chat, floqix:file-links, with floqix: in grey. Its details are titled the same.',
      Demo: () => <SkillsDemo look="full-name" />,
      pros: [
        'Shows the name you type to use it, /floqix:file-links, the one Claude knows.',
        'No new mark: the name itself says where the skill is from.',
      ],
      cons: [
        'floqix: reads as jargon until you know how plugins name their skills.',
        'They all sort together under F, away from where their own names would put them.',
        "Says nothing about Remove being unavailable until you open one.",
      ],
      basis: "Claude Code, which names a plugin's skills after the plugin",
    },
  ],
  recommendation:
    "B. It shows at a glance which skills come with Floqix, and so which you can't remove, with the faint mark the + menu already gives skills that are always on, and it leaves the list, its order and its search as they are. It bends your rule that a row doesn't say where its skill is, but Built-in is more about what you can do with a skill than where its folder is. Obsidian, IntelliJ IDEA and VS Code keep theirs in a section, as C does, which would suit Floqix better if it comes to carry many skills.",
  wide: true,
};
