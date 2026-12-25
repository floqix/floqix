import type { Review } from '@/lib/interfaces/Review';
import { ArrowDemo } from './components/ArrowDemo';
import { DotDemo } from './components/DotDemo';
import { VersionDemo } from './components/VersionDemo';

// The review of how the app shows that a container or an SSH host has an update, and how
// you update it.
export const review: Review = {
  title: 'How should the app show that a container or host has an update?',
  wide: true,
  intro:
    "You asked for the app to know when a container or an SSH host has an update, and for an indicator on the sidebar's Hosts row that leads to updating it. Today the app can't tell: a host's host server reports no version, and a host too old for the app shows only as Offline. Nor can the app update a remote host itself, as its key may run only host-server connect there, and the container has no access to Docker. So updating one means running its command there again, as Add a container and Add a host already say, which recreates the container or restarts the host server, and stops Claude in every session there. All three options share that: Update opens one dialog, with the command, a warning while Claude is working there, and what's kept. The container on the local machine is the exception, as the app creates it, so the app recreates it itself. The options differ in how they show the update. In each demo, build-box has Claude working in two sessions, gpu-01 is an SSH host, floqix is a container on the local machine, and old-box is too old for the app to connect to, which every option shows as a problem in its status. Copy doesn't reach your clipboard in this preview, and a button under the command stands in for running it.",
  research: [
    {
      name: 'This app',
      what: "On the Hosts page, what puts a problem right sits beside the status: Retry, Install, Sign in. The app's own update shows in a banner with a blue arrow and Update, and asks before a restart would stop Claude. Hosts report nothing about their version, so the host server has to start reporting it, and a host from before that, which reports none, is out of date.",
    },
    {
      name: 'Coder',
      what: 'The closest match, a list of remote workspaces: a quiet icon beside an out-of-date workspace\'s name opens a panel with the new version and Update, and Update asks first, warning that it can lose data that isn\'t kept. Running workspaces need you to acknowledge the risk.',
      url: 'https://coder.com/docs/user-guides/workspace-management',
    },
    {
      name: 'Tailscale',
      what: "The admin console's list of machines has a Version column, with a grey arrow for an update and a red one for a security update, a filter for both, and Start update on the row. Its own updates wait until a machine is idle.",
      url: 'https://tailscale.com/docs/features/client/update',
    },
    {
      name: 'Portainer',
      what: "A dot beside each container says whether its image is up to date, by comparing the image's digest with the registry's. It can be turned off, and leaves updating to you.",
      url: 'https://docs.portainer.io/faqs/troubleshooting/stacks-deployments-and-updates/how-does-the-image-update-notification-icon-work',
    },
    {
      name: 'Unraid',
      what: "What goes wrong: its Docker tab says update available for containers that are up to date, in many reports, until people stop believing it. A check that fails or can't tell must show nothing, never an update.",
      url: 'https://forums.unraid.net/bug-reports/stable-releases/docker-containers-showing-update-available-when-there-is-none-r2027/',
    },
    {
      name: 'Home Assistant',
      what: 'Updates show as a badge on Settings in the sidebar, with Skip, which hides one until a newer version is out. People ask for a way to clear the badge without skipping, which it doesn\'t have.',
      url: 'https://community.home-assistant.io/t/acknowledge-updates-to-remove-notification-badge/541358',
    },
    {
      name: 'Watchtower',
      what: 'Updates containers by itself, stopping them after 10 seconds, whatever runs inside. The wrong model where an update stops Claude mid-turn. The project is archived.',
      url: 'https://github.com/containrrr/watchtower',
    },
    {
      name: 'VS Code Remote - SSH',
      what: 'Updates its server on a host by itself as it connects. It can, as it installs over the host\'s own SSH server; the app deliberately can\'t, so it has to ask you to run the command.',
      url: 'https://code.visualstudio.com/docs/remote/faq',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'An indicator is passive and sits beside what it\'s about; a dialog is for what needs action now. Passive indicators are easily missed, which suits an update you can do without, but not one the app can\'t work without.',
      url: 'https://www.nngroup.com/articles/indicators-validations-notifications/',
    },
    {
      name: "IBM's Carbon",
      what: 'A status takes two of colour, shape and an icon, with words, and a dot will do where a count doesn\'t matter.',
      url: 'https://carbondesignsystem.com/patterns/status-indicator-pattern/',
    },
    {
      name: 'WCAG',
      what: 'An update that appears while you work is announced without taking focus, and colour alone can\'t carry it.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A dot, and Update beside the status',
      summary:
        "A blue dot at the end of the Hosts row. On the Hosts page, a host with an update says Connected, then Update, as one that's offline says Retry.",
      Demo: DotDemo,
      pros: [
        'What the Hosts page already does for every other fix, so nothing new to learn',
        'One click from the row to the update',
        'The dot is the quietest mark that still shows from any page',
      ],
      cons: [
        'Update looks as pressing as Retry, though the host works as it is',
        "The status column mixes whether Claude can work there with whether it's the latest",
        "The page doesn't say which version a host has until you open Update",
      ],
      basis: "This app's Retry, Install and Sign in, and Carbon's dot",
    },
    {
      letter: 'B',
      name: 'An arrow by the name, with a panel',
      summary:
        "The update banner's blue arrow at the end of the Hosts row, and after the host's name. A click on the name's arrow opens a small panel with both versions and Update.",
      Demo: ArrowDemo,
      pros: [
        'The status stays about whether Claude can work there',
        'The arrow is the one the app\'s own update shows, so it reads as an update',
        'Says what the update is, and what it stops, before you commit',
      ],
      cons: [
        'Two clicks to the update',
        'The app has no panels like it yet',
        'An icon by itself has to be learned, or pointed at',
      ],
      basis: "Coder's icon by a workspace's name",
    },
    {
      letter: 'C',
      name: 'A count, and a Version column',
      summary:
        'The Hosts row shows how many hosts have an update. The Hosts page has a Version column, with Update to under each that isn\'t the latest.',
      Demo: VersionDemo,
      pros: [
        'Every host\'s version in view, which helps when something goes wrong or you report a problem',
        'Tells you how many hosts to go through',
        'A link that says what it does, with nothing to learn',
      ],
      cons: [
        'A column for what matters only now and then',
        'Takes room, so Sessions leaves sooner in a narrow window',
        "A count is more than you need for something you'll do in one place",
      ],
      basis: "Tailscale's Version column",
    },
  ],
  recommendation:
    "A. Updating a host is a fix like Retry or Install, and the Hosts page already puts those beside the status, so it's where you'd look. The dot is enough on the Hosts row, as you only need to know there's something to look at. Whichever you pick: the host server reports its version as it connects, and the app compares it with the latest that floqix.com publishes for both kinds, every four hours with its own update check, so both kinds of host follow one model; a check that fails shows nothing; a host from before this, which reports no version, counts as out of date; a host too old to connect to says Too old, not Offline, with the same dialog; and when the latest host server needs a newer Floqix, the app offers to update Floqix first rather than the host.",
};
