import { SkillLists } from '@/components/skills-page/lib/skillLists';
import type { Skill } from '@/lib/bridge';
import type { DemoMcpServer } from './DemoMcpServer';

// What a search finds of each list (see DemoCatalog.matching).
type Found = { skills: Skill[]; systemSkills: Skill[]; servers: DemoMcpServer[]; systemServers: DemoMcpServer[] };

// What the review's demos list, made up for them: the skills you've found, and the one
// that comes with Floqix, harness, as the Skills page lists them; and the MCP servers
// Claude Code has, yours, from your settings, a project's .mcp.json and your claude.ai
// account, and the one that comes with Floqix, floqix, which gives Claude report_artifact
// (see artifactServer.main.ts in src/components/claude-input/lib/). Your servers show each
// state a server can be in: connected, waiting for you to sign in, and failing to start.
export class DemoCatalog {
  static readonly SKILLS: Skill[] = [
    {
      path: '/Users/you/code/floqix/.claude/skills/coding-style',
      name: 'coding-style',
      description: "How code in this repository is written: classes, names, tests and the app's components.",
      instructions: '# Coding style\n\nThese are the guidelines for how code in this repository is written. Follow them in all code you write or change.',
      files: [],
      scope: 'project',
      place: 'floqix',
    },
    {
      path: '/Users/you/code/floqix/.claude/skills/open-source-licensing',
      name: 'open-source-licensing',
      description: 'The steps for bringing anything from another open-source repository into this one, starting with its license.',
      instructions: "# Code from other projects\n\nRead the source's license first, and stop and ask when it conflicts with ours.",
      files: ['licenses/'],
      scope: 'project',
      place: 'floqix',
    },
    {
      path: '/Users/you/.claude/skills/release-notes',
      name: 'release-notes',
      description: "Writes a version's release notes from the commits since the last tag.",
      instructions: '# Release notes\n\nList what changed for the people who use the app, not for the people who wrote it.',
      files: [],
      scope: 'personal',
      place: 'Personal',
    },
    {
      path: '/Users/you/.claude/skills/brand-voice',
      name: 'brand-voice',
      description: "Writes in the team's voice: plain words, short sentences, no jargon.",
      instructions: '# Brand voice\n\nSay what the reader can do, in the words they would use.',
      files: ['examples.md'],
      scope: 'personal',
      place: 'Personal',
    },
  ];

  static readonly SYSTEM_SKILLS: Skill[] = [
    {
      path: '/Applications/Floqix.app/Contents/Resources/plugin/skills/harness',
      name: 'harness',
      description:
        "You're running inside a harness, Floqix, which tells the user when you need them, but not while a command or subagent you started in the background is still running.",
      instructions: '# Running inside Floqix\n\nFloqix knows when you need the user, and tells them, with nothing for you to do.',
      files: [],
      scope: 'system',
      place: 'Comes with Floqix',
    },
  ];

  static readonly SERVERS: DemoMcpServer[] = [
    {
      name: 'github',
      description: 'Issues, pull requests and code on GitHub.',
      scope: 'personal',
      place: 'Personal',
      transport: 'http',
      runs: 'https://api.githubcopilot.com/mcp/',
      status: 'connected',
      tools: [
        { name: 'create_issue', description: 'Opens an issue in a repository.' },
        { name: 'get_issue', description: 'Reads an issue, with its comments.' },
        { name: 'list_issues', description: "Lists a repository's issues, by state and label." },
        { name: 'create_pull_request', description: 'Opens a pull request from one branch into another.' },
        { name: 'get_pull_request', description: 'Reads a pull request, with its checks and reviews.' },
        { name: 'list_pull_requests', description: "Lists a repository's pull requests." },
        { name: 'search_code', description: 'Searches code across GitHub.' },
        { name: 'get_file_contents', description: 'Reads a file or folder from a repository.' },
      ],
    },
    {
      name: 'playwright',
      description: 'Drives a browser: opens pages, clicks, types and takes screenshots.',
      scope: 'personal',
      place: 'Personal',
      transport: 'stdio',
      runs: 'npx @playwright/mcp@latest',
      status: 'connected',
      tools: [
        { name: 'browser_navigate', description: 'Opens an address in the browser.' },
        { name: 'browser_snapshot', description: 'Reads the page as text, for Claude to act on.' },
        { name: 'browser_click', description: 'Clicks an element on the page.' },
        { name: 'browser_type', description: 'Types text into a field.' },
        { name: 'browser_take_screenshot', description: 'Takes a screenshot of the page.' },
        { name: 'browser_close', description: 'Closes the page.' },
      ],
    },
    {
      name: 'sentry',
      description: 'Errors and slow pages reported by Sentry.',
      scope: 'personal',
      place: 'Personal',
      transport: 'http',
      runs: 'https://mcp.sentry.dev/mcp',
      status: 'needs-sign-in',
      tools: [],
    },
    {
      name: 'billing-db',
      description: "Reads the billing database's tables, for questions about the data.",
      scope: 'project',
      place: 'billing-api',
      transport: 'stdio',
      runs: 'node ./tools/db-mcp.js',
      status: 'failed',
      problem: 'It stopped as it started: connect ECONNREFUSED 127.0.0.1:5432.',
      tools: [],
    },
    {
      name: 'claude.ai Linear',
      description: 'Issues, projects and cycles in Linear.',
      scope: 'account',
      place: 'claude.ai',
      transport: 'account',
      runs: 'Linear, a connector on your claude.ai account',
      status: 'connected',
      tools: [
        { name: 'list_issues', description: 'Lists issues, by team, state or assignee.' },
        { name: 'get_issue', description: 'Reads an issue, with its comments.' },
        { name: 'create_issue', description: 'Opens an issue in a team.' },
        { name: 'update_issue', description: "Changes an issue's state, assignee or priority." },
      ],
    },
  ];

  static readonly SYSTEM_SERVERS: DemoMcpServer[] = [
    {
      name: 'floqix',
      description:
        "Lets Claude show you what it made in a chat, such as each commit it makes and each pull request it opens, in the chat's side panel.",
      scope: 'system',
      place: 'Comes with Floqix',
      transport: 'app',
      runs: 'Inside Floqix',
      status: 'connected',
      tools: [
        {
          name: 'report_artifact',
          description:
            'Shows the user something you made in this session, in the side panel beside the chat: a git commit you made, or a pull request you opened.',
        },
      ],
    },
  ];

  // What a search (query) finds in each of the four lists, each by name, as the Skills
  // page finds its skills; with no words, all of them.
  static matching(query: string): Found {
    return {
      skills: SkillLists.matching(DemoCatalog.SKILLS, query),
      systemSkills: SkillLists.matching(DemoCatalog.SYSTEM_SKILLS, query),
      servers: DemoCatalog.matchingServers(DemoCatalog.SERVERS, query),
      systemServers: DemoCatalog.matchingServers(DemoCatalog.SYSTEM_SERVERS, query),
    };
  }

  // The servers in list that match a search (query: the words looked for in their names,
  // what they do and where they are), by name, as the Skills page finds its skills.
  private static matchingServers(list: DemoMcpServer[], query: string) {
    const needle = query.trim().toLowerCase();
    return [...list]
      .sort((a, b) => a.name.localeCompare(b.name))
      .filter((server) => `${server.name} ${server.description} ${server.place}`.toLowerCase().includes(needle));
  }
}
