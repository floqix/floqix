import type { Review } from '@/lib/interfaces/Review';
import { BadgesDemo } from './components/badges-demo/BadgesDemo';
import { CountDemo } from './components/count-demo/CountDemo';
import { GridDemo } from './components/grid-demo/GridDemo';
import { HostsDemo } from './components/hosts-demo/HostsDemo';

// How the Skills page shows which containers and hosts a skill has been synced to, and has
// you choose them.
export const review: Review = {
  title: 'Where a skill is synced',
  intro:
    "Skills you add are on your local machine, so Claude can't use them in a container or on a host. Here are four ways for the Skills page to show where each one has been synced, and to choose where. In all of them a skill is copied into floqix_skill_sync, at the root of the project's folder there, and sessions in that project load it from there. As the folder is the project's, a host with two projects shows twice. Each demo has one skill that failed and one host that's offline. Nothing is copied or saved.",
  research: [
    {
      name: 'VS Code',
      what: 'With a remote host open, its Extensions view groups what is installed under the host and under Local, dims a local extension that has to be installed on the host, and has a button that installs local ones there.',
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'Claude Desktop',
      what: 'It copies plugins and account skills to an SSH host as a session starts, and the session lists the plugins it left out.',
      url: 'https://code.claude.com/docs/en/desktop-ssh',
    },
    {
      name: 'Cursor',
      what: 'One switch syncs all your personal skills to its Cloud Agents, and it uploads each change shortly after you save it.',
      url: 'https://cursor.com/docs/skills',
    },
    {
      name: 'Portainer',
      what: "Its list of Edge Stacks sums up each stack's deployment over all its environments, by status, and a click on the stack opens its details.",
      url: 'https://docs.portainer.io/user/edge/stacks',
    },
    {
      name: 'Mylio',
      what: 'Its sync panel lists each device with its connection, an icon for syncing, complete or offline, and how many files still wait.',
      url: 'https://manual.mylio.com/topic/understanding-the-sync-panel',
    },
    {
      name: 'Syncthing',
      what: "Someone who syncs to many devices asked to fold away the ones that are up to date, as they hide the ones with a problem.",
      url: 'https://forum.syncthing.net/t/client-gui-able-to-view-remote-devices-grouped-collapsed-by-their-status/22869',
    },
    {
      name: 'Carbon',
      what: "IBM's design system has one indicator that stands for several statuses take the one that needs the most attention, and warns that more than five or six indicators can overwhelm people.",
      url: 'https://carbondesignsystem.com/patterns/status-indicator-pattern/',
    },
    {
      name: 'Google Open Health Stack',
      what: "Its guidelines for syncing say that being offline shouldn't look like an error, and give a failed sync a look of its own.",
      url: 'https://developers.google.com/open-health-stack/design/offline-sync-guideline',
    },
    {
      name: 'Atlassian',
      what: 'Jira shows what is not synced yet only in a few places: on everything it would be clutter, and with none people would wrongly believe their work was saved.',
      url: 'https://www.atlassian.com/blog/how-we-build/sync-indicators',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A summary on each row, the hosts in the details',
      summary: "Each row ends with one icon and a few words, what needs you first. The skill's details list every container and host, with its state and a switch.",
      Demo: CountDemo,
      pros: [
        'It reads as the MCP servers tab does, whose rows end with their state.',
        'It takes the same room with two hosts or twenty, and a failure still shows in the list.',
        'The details have room for the folder, the reason it failed and Retry.',
      ],
      cons: ["The list doesn't name the hosts: that takes a click.", 'Syncing every skill to a new host means opening each one.'],
      basis: "Portainer's Edge Stacks, Carbon's consolidated status, and Floqix's own MCP servers tab",
    },
    {
      letter: 'B',
      name: 'A badge for each host on the row',
      summary: 'Each row names the hosts its skill is on, two at most and then how many more. The details are the same as in A.',
      Demo: BadgesDemo,
      pros: ['It answers which hosts, not only how many, without a click.', 'A host that failed is named in the list.'],
      cons: [
        "It takes room from the descriptions, most of all while the details are open.",
        'Past two hosts it hides the rest anyway.',
        "Seven icons for five skills here, where Carbon warns past five or six.",
      ],
      basis: 'Labels on an issue in GitHub',
    },
    {
      letter: 'C',
      name: 'A grid of skills and hosts',
      summary: 'A row for each skill and a column for each container or project on a host. A click on a cell syncs the skill there, or stops.',
      Demo: GridDemo,
      pros: ['Everything at once: what a host is missing shows as a gap.', 'The fastest way to set up many skills on many hosts.'],
      cons: [
        "Icons alone, so what each means takes pointing at it, and there's no room for why one failed.",
        'It outgrows the page at about six columns.',
        'The descriptions go, and an accidental click copies or removes a skill.',
      ],
      basis: 'Permission tables, with a row for each permission and a column for each role',
    },
    {
      letter: 'D',
      name: 'A Hosts tab',
      summary: 'The skills list stays as it is. A third tab lists the containers and hosts, and a click on one opens the skills it has, each with a switch.',
      Demo: HostsDemo,
      pros: ['The best for setting up a new host, as all its skills are in one place.', 'Nothing is added to the skills list.'],
      cons: [
        "It doesn't answer your question, where is this skill, without opening every host.",
        'A failure is out of sight unless the tab has an indicator too.',
      ],
      basis: "VS Code's groups by host, and Mylio's list of devices",
    },
  ],
  recommendation:
    "A. It answers where a skill is with one click, shows a failure without any, and works as the MCP servers tab beside it does. Its weak spot is a new host, so I'd add one thing from D: when you add a container or a host, New project offers to sync the skills you choose to it.",
  wide: true,
};
