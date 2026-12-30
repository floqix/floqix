import type { Review } from '@/lib/interfaces/Review';
import { ChangesPageDemo } from './components/ChangesPageDemo';
import { EveryProjectDemo } from './components/EveryProjectDemo';
import { MapPageDemo } from './components/MapPageDemo';
import { OneAnswerDemo } from './components/OneAnswerDemo';
import { OutOfSyncFirstDemo } from './components/OutOfSyncFirstDemo';
import { PickProjectsDemo } from './components/PickProjectsDemo';
import { StatusPopoverDemo } from './components/StatusPopoverDemo';
import { TablePageDemo } from './components/TablePageDemo';
import { UnfoldDemo } from './components/UnfoldDemo';
import { VersionsDemo } from './components/VersionsDemo';

// A design review: when you click a skill on the Skills page, how you see each project's copy of it,
// and resync the ones that are out of sync. Ten options, each a working demo of the page with its
// syncing simulated: three in the side panel, three on the list, three on a page and one in a dialog.
export const review: Review = {
  wide: true,
  title: "A skill's sync status in each project",
  intro:
    "Once you change a skill, the copies of it in your projects' .floqix folders are out of date. These are ten ways to see that for each project when you click the skill, and to resync it. A to C use the side panel, D to F the list, G to I a page, and J a dialog. Every demo works and starts from the same eight projects: code-review is out of sync in four, each for a different reason, and one project's host is offline. The first resync to docs-site fails, so you can see that too. Above each demo, you can start from other projects, or edit the skill yourself. I assumed that Floqix compares the copies whenever you open the page but copies only when you press Resync, that Resync overwrites a copy someone changed in a project, and that MCP servers and plugins will get the same design.",
  research: [
    {
      name: 'Floqix itself',
      what: 'It synced skills to hosts until December 25. You had picked a summary on each row with the hosts in the side panel, over a badge for each host, a grid of skills and hosts, and a Hosts tab. So none of the ten is a grid, or starts from the projects.',
    },
    {
      name: 'Argo CD',
      what: 'Refresh compares an app with what Git has, and Sync makes it match. The demos keep the two apart as well: comparing happens by itself, and copying waits for Resync.',
      url: 'https://argo-cd.readthedocs.io/en/stable/core_concepts/',
    },
    {
      name: 'Rancher Fleet',
      what: "What someone changed on a cluster is Modified, a state apart from OutOfSync, and a group of clusters shows the worst state in it. Here, a copy changed in its project says so, and a skill's row shows the worst of its copies.",
      url: 'https://fleet.rancher.io/reference/ref-status-fields',
    },
    {
      name: 'chezmoi',
      what: 'It asks before it overwrites a file that changed since it last wrote it, and chezmoi diff shows what would change. H does the second for a skill.',
      url: 'https://www.chezmoi.io/reference/commands/apply/',
    },
    {
      name: 'Syncthing',
      what: "A folder that only sends shows Override Changes once it's out of sync, which makes every other device's copy match its own. Resync does the same: copies go one way, and yours wins.",
      url: 'https://docs.syncthing.net/users/foldertypes',
    },
    {
      name: 'VS Code',
      what: "Each extension that's out of date has an Update button, and one command updates all of them. Most of the ten have both.",
      url: 'https://code.visualstudio.com/docs/configure/extensions/extension-marketplace',
    },
    {
      name: 'Figma',
      what: "The Libraries icon gets a badge once a library that the file uses has changed. From there you can review the updates first, and take one or all of them. Here, the status in a skill's row does the badge's job.",
      url: 'https://help.figma.com/hc/en-us/articles/360039234193',
    },
    {
      name: 'Octopus Deploy',
      what: "Each environment has a card with the release it has and how long ago it got it, and a badge once there's a newer one. C goes by version too.",
      url: 'https://octopus.com/docs/projects/project-dashboard',
    },
    {
      name: 'GitHub Desktop',
      what: "The state of a pull request's checks sits beside the branch's name. A click on the pull request's number there opens the checks, with a way to run them again. E does that with a skill's status.",
      url: 'https://docs.github.com/en/desktop/working-with-your-remote-repository-on-github-or-github-enterprise/viewing-and-re-running-checks-in-github-desktop',
    },
    {
      name: 'MainWP',
      what: 'It updates the plugins of many WordPress sites, listed by plugin or by site, with Update All on each. F lists what to resync by skill.',
      url: 'https://docs.mainwp.com/sites/updates/manage-updates',
    },
    {
      name: 'GOV.UK',
      what: "Its task list leaves a finished task as plain text, so that the ones left stand out. Here, the word Synced is grey, and only what needs you has a colour.",
      url: 'https://design-system.service.gov.uk/components/task-list/',
    },
    {
      name: 'Open Health Stack',
      what: "Google's guideline for apps that sync says that being offline shouldn't look like an error, that the time of the last update should show only where it matters, and that people shouldn't pick what to sync. The last speaks against J.",
      url: 'https://developers.google.com/open-health-stack/design/offline-sync-guideline',
    },
    {
      name: 'Microsoft',
      what: "It recommends a list and an item's details side by side where the window has room, and one at a time where it hasn't. A to C work that way, as the Skills page does now. G to I show one at a time at any width.",
      url: 'https://learn.microsoft.com/en-us/windows/apps/design/controls/list-details',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Every project in the side panel',
      summary: "The side panel gets a Projects section: every project with the state of its copy, Resync on each that needs it, and one button for all of them. Those that need it come first.",
      Demo: EveryProjectDemo,
      pros: [
        'Click a skill and every project is there, with nothing to unfold or open.',
        'The list stays beside it, so you can go from skill to skill.',
        "It's the smallest change, and the same section fits the side panels of MCP servers and plugins.",
      ],
      cons: [
        'With dozens of projects, the section is a long scroll, and pushes the instructions and details down.',
        "It says that a copy was changed in its project, but not what you'd overwrite.",
      ],
      basis: "the Skills page now, and VS Code's extensions",
    },
    {
      letter: 'B',
      name: 'One answer, one button',
      summary: 'The side panel opens on one sentence that says how the copies are, and one button that syncs them. Under it are only the projects that need it, with the rest folded away.',
      Demo: OneAnswerDemo,
      pros: [
        "Is it in sync, and if not, fix it: that's the first thing in the panel.",
        "It stays short with any number of projects, and shrinks to one line once all are synced.",
      ],
      cons: [
        'You asked to see all the projects, and the ones that are synced take another click.',
        'It comes before what the skill is for, so a skill you open to read about starts with syncing.',
      ],
      basis: "Syncthing's folder details",
    },
    {
      letter: 'C',
      name: 'Which version each project has',
      summary: "The side panel draws the skill's versions down a line, each with the projects that have it. Resync moves a project up to your version.",
      Demo: VersionsDemo,
      pros: [
        'You see how far behind each project is, and what they have in common.',
        'Each group has its own Resync, so you can leave out the copies that were changed in their projects.',
      ],
      cons: [
        'Floqix would have to keep every version of every skill to tell them apart, which it has no other use for.',
        'It takes longer to find one project, as they go by version rather than in a list.',
      ],
      basis: "Octopus Deploy's project dashboard",
    },
    {
      letter: 'D',
      name: 'The skill unfolds in the list',
      summary: "There's no side panel. A click unfolds the skill in place, with its projects in columns and what else you can do with it, and several can be open at once.",
      Demo: UnfoldDemo,
      pros: [
        "It has the list's whole width, so many projects fit without a scroll.",
        'You can compare two skills, and nothing covers the list, however narrow the window.',
      ],
      cons: [
        'An open skill pushes the ones under it out of view.',
        'The MCP servers and Plugins tabs open a side panel, so the three tabs would work in two ways.',
        "The skill's instructions and details lose their place.",
      ],
      basis: 'the system skills, which unfold in the list now',
    },
    {
      letter: 'E',
      name: 'A popover from the status',
      summary: "The status in a skill's row is a button that opens its projects in a popover. The rest of the row opens the side panel, as it does now.",
      Demo: StatusPopoverDemo,
      pros: [
        'From seeing that something is out of sync to fixing it is two clicks, in the same spot.',
        'The side panel stays about the skill itself.',
      ],
      cons: [
        "A click on the skill, which is what you described, doesn't show the projects. Only a click on its status does.",
        'A row with two buttons is easy to get wrong, and the popover has no room for a Resync button on each project.',
      ],
      basis: 'the checks in GitHub Desktop',
    },
    {
      letter: 'F',
      name: "What's out of sync first",
      summary: 'The page starts with the skills that are out of sync, each with the projects that need it, and one button that resyncs all of them. A click on a skill opens the side panel, as in A.',
      Demo: OutOfSyncFirstDemo,
      pros: [
        'After you change several skills, one button brings every project up to date.',
        "You see which skill is behind in which project without opening anything.",
      ],
      cons: [
        'Skills move between the two parts of the list as they fall out of sync, so each is harder to find.',
        'One click overwrites many copies at once, the ones changed in their projects too.',
        "It's A plus more to build, so it could follow A later.",
      ],
      basis: "MainWP's updates, and VS Code's Update All Extensions",
    },
    {
      letter: 'G',
      name: 'A page with a table',
      summary: 'A click opens the skill as a page: a bar with how many projects are in each state, and a table of them. SKILL.md is in the second tab.',
      Demo: TablePageDemo,
      pros: [
        'It has room for all there is to know: where each project is, its state, and when it last synced.',
        'It works for dozens of projects, with a search and a filter for each state.',
      ],
      cons: [
        "The list is gone while you're there, so checking five skills takes five trips.",
        'With a handful of projects, most of the page is empty.',
        "MCP servers and plugins have no page, so they'd each need one too.",
      ],
      basis: 'the Hosts page, whose table this one is drawn as',
    },
    {
      letter: 'H',
      name: 'See what changes, then resync',
      summary: "A page with the projects at the left, and at the right what Resync would change in the one you pick, file by file, as the chat shows Claude's edits.",
      Demo: ChangesPageDemo,
      pros: [
        "It's the only one that shows what someone added to a copy before you overwrite it.",
        'You also see what a project has been missing since its last sync.',
      ],
      cons: [
        'You mostly know what you changed, so the diff stands between you and a button you were going to press.',
        "It's the most to build: Floqix has to read every file of both copies, on hosts too.",
      ],
      basis: 'chezmoi diff, and the diffs in a chat',
    },
    {
      letter: 'I',
      name: 'A map of where it goes',
      summary: 'A page with your version at the left and an arrow to each project, under the host it runs on. The arrow is whole, dashed, or dotted by the state of the copy, and a dot runs along it while it syncs.',
      Demo: MapPageDemo,
      pros: [
        'You see that copies go one way, and why some projects are out of reach: their host is offline.',
        "It's the clearest while something syncs.",
      ],
      cons: [
        "It takes a page to say what A says in the side panel. The lines add that copies go one way, which you only learn once.",
        'The more projects there are, the less of the map you see at a time, and it has no search.',
      ],
      basis: "the chat's agent map",
    },
    {
      letter: 'J',
      name: 'Pick the projects',
      summary: 'The side panel has one line and a Resync… button, which opens a dialog with every project, where you check the ones that get your version. Those out of sync start checked.',
      Demo: PickProjectsDemo,
      pros: [
        'You can leave out a project whose copy was changed on purpose, and resync the rest at once.',
        'It says what will be overwritten before anything is.',
      ],
      cons: [
        'Resyncing all of them, which is what you mostly want, takes one more click every time.',
        "You don't see any of the projects until you open the dialog.",
      ],
      basis: 'Add skills, where you check the skills to add',
    },
  ],
  recommendation:
    "A: the side panel, rather than a page. A project needs only a name, a state, and a button, which fit in 400 pixels, and the list stays beside them as you go from skill to skill. It's also what you picked when skills synced to hosts, and the same section then works for MCP servers and plugins, which have a side panel and no page. I'd put B's sentence over the projects, as it says how things stand before you read any of them. Pick G instead if you expect dozens of projects. And if you often change copies in their projects, H's diff is worth adding to A later, behind a link on those copies.",
};
