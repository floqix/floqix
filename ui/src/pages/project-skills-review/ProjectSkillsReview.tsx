import type { Review } from '@/lib/interfaces/Review';
import { BadgesDemo } from './components/badges-demo/BadgesDemo';
import { ProjectPickerDemo } from './components/project-picker-demo/ProjectPickerDemo';
import { ScopeSwitchDemo } from './components/scope-switch-demo/ScopeSwitchDemo';
import { SectionsDemo } from './components/sections-demo/SectionsDemo';

// How the Skills page lists the skills in each project's .claude/skills, beside yours,
// so it's clear which are a project's, and whose.
export const review: Review = {
  title: 'Project skills on the Skills page',
  intro:
    "The Skills page lists the skills you've added and the system skills. Claude Code also loads every skill in a project's .claude/skills folder in that project's sessions, and those don't show unless you add them by hand. Here are four ways to list them on their own, for every project in the sidebar, and make clear which skills are a project's, and which project's. I've assumed the app reads them from each project's folder as the page opens, on the local machine, in a container or on an SSH host, and that a project with no skills doesn't show. A project skill can't be removed from the list, as it's listed because it's in the project: its details say to delete its folder instead. Every demo has the same skills: four of yours, three projects with skills, one of them in a container, a fourth project with none, and api-server's write-tests, whose name is the same as one of your personal skills, so Claude Code loads yours in its place. Nothing is read or saved.",
  research: [
    {
      name: 'VS Code',
      what: "Its Agent Customizations editor has a tab for each kind, Skills among them, and in each lists the items under Workspace and User, each with its own + button. Its reference table names the two locations Project and Personal scope.",
      url: 'https://code.visualstudio.com/docs/copilot/customization/overview',
    },
    {
      name: 'Claude Code',
      what: "Its docs call skills Personal (~/.claude/skills) and Project (.claude/skills), and a personal skill wins over a project's of the same name. Its /plugin Installed tab lists each plugin with its scope, and offers to install one for you, or for all collaborators on the repository.",
      url: 'https://code.claude.com/docs/en/skills',
    },
    {
      name: 'Claude Code /memory',
      what: "Lists the memory files of the user and the project scopes together, including those that don't exist yet, which it creates when you pick one.",
      url: 'https://code.claude.com/docs/en/memory',
    },
    {
      name: 'Claude Code MCP',
      what: "claude mcp list says when servers in different scopes share a name, and marks a project's server you haven't approved yet.",
      url: 'https://code.claude.com/docs/en/mcp',
    },
    {
      name: 'Claude',
      what: "On Team and Enterprise plans, Customize → Skills lists skills in three sections: Personal skills, Shared with you, and Organization skills.",
      url: 'https://support.claude.com/en/articles/12512180-use-skills-in-claude',
    },
    {
      name: 'Cursor',
      what: "Its Rules settings have a group for each project, with New next to the project, beside User Rules and Team Rules, which you can't turn off when the team enforces them.",
      url: 'https://docs.grok.com/build/agents-window/rules',
    },
    {
      name: 'Visual Studio',
      what: "Its Skills list holds the repository, workspace, user and built-in skills together, and a new skill asks whether it's for the workspace or personal.",
      url: 'https://learn.microsoft.com/visualstudio/ide/copilot-agent-skills',
    },
    {
      name: 'Codex',
      what: 'Labels each skill with its scope, REPO, USER, ADMIN or SYSTEM, and lists two skills of the same name from different scopes side by side rather than merging them.',
      url: 'https://learn.chatgpt.com/docs/build-skills',
    },
    {
      name: 'Windsurf',
      what: "Its rules have + Global and + Workspace, and labels the organization's rules System, which you can't remove.",
      url: 'https://docs.devin.ai/windsurf/plugins/cascade/memories',
    },
    {
      name: 'VS Code Settings',
      what: 'User, Workspace and Folder are tabs, one scope shown at a time, as you edit settings for one scope at a time.',
      url: 'https://code.visualstudio.com/docs/configure/settings',
    },
    {
      name: 'JetBrains IDEs',
      what: 'Marks each setting stored in the project with a For current project icon. A setting without it holds for every project.',
      url: 'https://www.jetbrains.com/help/idea/configuring-project-and-ide-settings.html',
    },
    {
      name: 'GitHub CLI',
      what: "gh skill list takes --scope project or user, as a filter, and gives each skill's scope and path.",
      url: 'https://cli.github.com/manual/gh_skill_list',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A section for each project',
      summary:
        "Your skills come first, under a line of their own, then each project's under a line with its icon, its name and \"Project skills\", which folds them away as the system skills fold. Unfolded, a line says where they are and where Claude loads them.",
      Demo: SectionsDemo,
      pros: [
        "Whose each skill is, at a glance, while a row still doesn't say where its skill is, as you asked.",
        'It builds on what the page has: the system skills already fold away under a line.',
        'A project you rarely open folds away, and a search could match in every section at once.',
        'The most common pattern: VS Code, Cursor and Claude group by scope in one list.',
      ],
      cons: [
        'With many projects, the list gets long before you fold some.',
        'The same skill name can show in two sections, such as write-tests here, which only the details explain.',
      ],
      basis: "VS Code's Workspace and User groups, Cursor's group for each project, and Floqix's own system skills line",
    },
    {
      letter: 'B',
      name: "A label on each project skill's row",
      summary: "One list by name, as now, with yours and the projects' together. A project skill's row ends with a grey label: its project's icon and name.",
      Demo: BadgesDemo,
      pros: ['The smallest change to the page.', 'Two skills of the same name sit next to each other, which shows they differ.'],
      cons: [
        "It goes against what you asked before, that a row doesn't say where its skill is.",
        "A project's skills are scattered through the list, so you can't see what one project has.",
        "The label takes room from the description, and with the details open it truncates to an icon and a few letters.",
      ],
      basis: "Codex's scope labels, and JetBrains' For current project icon",
    },
    {
      letter: 'C',
      name: 'Yours and Project skills, a switch apart',
      summary: "A switch under the tabs between Yours and Project skills, each with a count. Project skills lists them under a line for each project.",
      Demo: ScopeSwitchDemo,
      pros: ['Your own list stays as it is now.', "Unmistakable: you're never looking at both at once."],
      cons: [
        "It goes against having no filters by where skills are, as you asked before.",
        'Tabs inside tabs: a second row of controls under Skills and MCP servers.',
        "You can't see your skills and a project's together, which is how Claude gets them.",
      ],
      basis: "VS Code's Settings tabs, one scope at a time, and gh skill list --scope",
    },
    {
      letter: 'D',
      name: 'A project picker',
      summary: "A project picker beside the title turns the page into what Claude has in that project's sessions: its project skills, then yours, then the system skills.",
      Demo: ProjectPickerDemo,
      pros: [
        "Answers what Claude will have when you work in a project, which none of the others do.",
        "One project's skills at a time, so the list stays short however many projects you have.",
      ],
      cons: [
        "You can't see every project's skills at once, or find which project has a skill.",
        'The page has to pick a project to open on, and the picker is one more control beside the search and Add skills.',
        "Your skills that you install from the + menu aren't loaded in every session, so listing them there overstates what Claude has.",
      ],
      basis: "Claude Code's /memory, which lists what applies where you are",
    },
  ],
  recommendation:
    "A. It makes whose each skill is clear without labelling any row, follows what VS Code, Cursor and Claude do, and works as the system skills line already does. I'd word its line as the demo does, the project's name, then \"Project skills\" and the count, and keep each project unfolded until you fold it, remembering that from one visit to the next.",
  wide: true,
};
