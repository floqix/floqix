import type { Review } from '@/lib/interfaces/Review';
import { MenuDemo } from './components/MenuDemo';
import { TabsDemo } from './components/TabsDemo';
import { WizardDemo } from './components/WizardDemo';

// The design review of how Add a host offers an existing host or a new one to set up
// (see src/pages/CLAUDE.md).
export const review: Review = {
  title: 'Adding a host: one already set up, or a new one',
  intro:
    "Add a host, in the New project popup's Machine menu, now asks for a name and an address. As you asked, it offers two ways instead. An existing host already runs the app's container, and needs only its IP address. A new host is set up step by step: pick its system, and a snippet for that system shows, to paste on the computer, which starts the container and prints the IP address to give the app. Both ways end with that address, which also names the host, as the name field goes. The snippets pull a stand-in image, registry.example.com/agentic-ide, until the container is published on GitHub. Each popup below works: try both ways in each.",
  research: [
    {
      name: 'Portainer',
      what: 'Add environment offers its Agent, among other ways to connect. It says to copy the docker run command for the kind of computer, Linux & Windows WSL or Windows WCS, and run it there, and under the command asks for the address, with Connect.',
      url: 'https://docs.portainer.io/admin/environments/add/docker/agent',
    },
    {
      name: 'GitHub Actions',
      what: "New self-hosted runner has you pick the computer's system and processor, then lists the shell commands to run on it, in order.",
      url: 'https://docs.github.com/en/actions/hosting-your-own-runners/managing-self-hosted-runners/adding-self-hosted-runners',
    },
    {
      name: 'Cloudflare Tunnel',
      what: "Setting up a tunnel is a series of steps: choose the computer's system, copy the install command and run it in a terminal there, and wait for it to connect, after which the tunnel shows as Healthy.",
      url: 'https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/get-started/create-remote-tunnel/',
    },
    {
      name: 'Rancher',
      what: 'The Clusters page has Import Existing for a cluster you already run, apart from making a new one. Registering it ends in a kubectl command to copy and run on the cluster.',
      url: 'https://ranchermanager.docs.rancher.com/how-to-guides/new-user-guides/kubernetes-clusters-in-rancher-setup/register-existing-clusters',
    },
    {
      name: 'Tailscale',
      what: 'Its Linux download is one command to paste, curl -fsSL https://tailscale.com/install.sh | sh.',
      url: 'https://tailscale.com/download/linux',
    },
    {
      name: 'Coolify',
      what: 'Adds a server you already have from its IP address or domain, with an SSH user and key, then checks the connection and installs Docker there itself.',
      url: 'https://coolify.io/docs/core/infrastructure/servers/add-server',
    },
    {
      name: 'GitHub Desktop',
      what: 'Adds a repository you already have from a row of its own in the File menu, Add local repository, apart from making a new one.',
      url: 'https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-a-repository-from-your-local-computer-to-github-desktop',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Two tabs in Add a host',
      summary:
        'Add a host has Existing host and New host as two tabs across its top. Existing host is the IP address alone. New host is three numbered steps on one page: pick the system, copy the snippet that shows for it, and give the IP address it printed.',
      Demo: TabsDemo,
      pros: [
        'One click between the two ways, in the one popup Add a host opens now.',
        "A new host's whole setup is in view at once: what's coming, and the snippet to come back to while you're at the other computer.",
        'The command and the address on one page, as Portainer and GitHub lay them out.',
      ],
      cons: [
        "New host is tall, about 750px with Linux's snippet, so it scrolls inside the popup, which stops at 680px.",
        'Two tabs read as two forms, though both end in the same field.',
      ],
      basis: "Portainer's Add environment, GitHub's new self-hosted runner",
    },
    {
      letter: 'B',
      name: 'Choose first, then a page a step',
      summary:
        "Add a host opens on the choice, Existing host or New host, each with a line on what it means. Existing host goes to the IP address. New host goes through three pages, with a bar for how far it's got: pick the system, the snippet, then the IP address, with Back and Next.",
      Demo: WizardDemo,
      pros: [
        'Says what each way means before you choose.',
        'Each page asks one thing, and the snippet has the popup to itself.',
        'Room for steps to come, such as signing Claude in on the host.',
      ],
      cons: ['More clicks: five pages for a new host, counting the choice.', "You don't see what's ahead, and the snippet is a page back from the address."],
      basis: "Cloudflare Tunnel's setup, Rancher's Import Existing",
    },
    {
      letter: 'C',
      name: 'Two rows in the Machine menu',
      summary:
        'The Machine menu ends with Add an existing host… and Set up a new host… in place of Add a host…, and each opens a popup of its own: the IP address alone, or the three steps on one page, as in A.',
      Demo: MenuDemo,
      pros: ["You pick the way in the menu you're already in, with no choice inside the popup.", 'Each popup does one thing, so Add an existing host is as small as it gets.'],
      cons: [
        'A menu row has no room to say what its way means.',
        'Two rows where there was one, in a menu that also lists every host.',
        "Set up a new host is as tall as A's New host, and scrolls the same way.",
      ],
      basis: "GitHub Desktop's File menu, Coolify's add a server",
    },
  ],
  recommendation:
    "A. It keeps both ways one click apart in the popup you know, and shows a new host's setup whole, so you see what it takes before you go to the other computer and can come back to the snippet while you're there. Three short steps don't need a page each. If the scrolling in New host bothers you, B is the one that never scrolls.",
  wide: true,
};
