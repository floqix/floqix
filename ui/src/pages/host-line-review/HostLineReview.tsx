import type { Review } from '@/lib/interfaces/Review';
import { BothAddressesDemo } from './components/BothAddressesDemo';
import { InternetAddressDemo } from './components/InternetAddressDemo';
import { NameDemo } from './components/NameDemo';

// The design review of how Add a host splits the line a host's snippet printed into its
// address, its port and its key, and which address the field starts with (see
// src/pages/CLAUDE.md).
export const review: Review = {
  title: "Splitting a host's line into its address, port and key",
  intro:
    "As you asked, pasting the line a host's snippet printed into Add a host now splits it in place: the Address field keeps only the address, a Port field comes in beside it, and under them shows the SSH key the app will trust there, with the user it signs in as, for you to check. You can change the address and the port, as a host behind a router, or one you reach some other way, needs, and the app then reaches for the host at just that address, on that port, rather than at every address in the line at once. That popup is the same in every option: what they change is what the snippet prints, and so the address the field starts with. The table over each demo shows what that means wherever the host is, on your network, in a cloud, or behind your router while you're out, and what you'd do before Add host reaches it. Pick a row to see it in the popup, which opens with the line already pasted; change what needs changing, and press Add host, which pretends to reach the host from your laptop, as the app would. Start over empties the field, to copy the line and paste it yourself. The same fields come in New host's third step.",
  research: [
    {
      name: 'Docker Swarm',
      what: "docker swarm init advertises the computer's address to the others, and picks it itself only when the computer has one: with several, it stops and asks you to name it, with --advertise-addr.",
      url: 'https://docs.docker.com/reference/cli/docker/swarm/init/',
    },
    {
      name: 'kubeadm',
      what: "kubeadm init ends by printing the command that joins another computer: the control plane's address and port, then a hash of its CA's key, which the joining computer checks the control plane against before it trusts it.",
      url: 'https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/',
    },
    {
      name: 'Portainer',
      what: "Its Agent has you run a docker run command on the host, then type where to reach it: the host's name or address, and the agent's port, 9001 unless you changed it.",
      url: 'https://docs.portainer.io/admin/environments/add/docker/agent',
    },
    {
      name: 'VS Code Remote - SSH',
      what: 'Add New SSH Host takes a whole ssh command and writes it into your SSH config as a host of its own, which you can open and change.',
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'Coolify',
      what: 'Adds a server from its IP address or domain, the port and user SSH signs in with, and a private key, each a field of its own.',
      url: 'https://coolify.io/docs/core/infrastructure/servers/add-server',
    },
    {
      name: 'Syncthing',
      what: 'Knows each device by an ID made from its key, apart from where it is, which it works out for you unless you give the addresses yourself.',
      url: 'https://docs.syncthing.net/dev/device-ids.html',
    },
    {
      name: 'OpenSSH',
      what: "The first time it reaches a host, it shows the host key's fingerprint and asks whether to trust it, unless it has the key already, as the app does from the line.",
      url: 'https://man.openbsd.org/ssh_config#StrictHostKeyChecking',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Its name',
      summary:
        "The snippet stops asking the internet for the computer's address, and prints its name alone, as claude@my-pc:2222. The field starts with the name, which reaches the host from its own network. From anywhere else, as for a server in a cloud, you put the address you reach it at.",
      Demo: NameDemo,
      pros: [
        "Nothing guessed: the name is the computer's own, and the snippet asks no server for an address.",
        'The shortest line, holding just what the field shows.',
        "Right as it is on the host's own network.",
      ],
      cons: [
        'A server in a cloud starts with a name only its cloud knows, such as ip-172-31-5-10: you type its public address, which you used to reach it to run the snippet.',
        "Behind your router while you're out, you need your home's public address, which nothing in the app shows you.",
      ],
      basis: "Docker Swarm, which won't pick an address for you",
    },
    {
      letter: 'B',
      name: "The internet's address",
      summary:
        "The snippet keeps asking checkip.amazonaws.com for the address the internet sees the computer at, and prints that alone, as claude@203.0.113.7:2222, or the name when it can't find one. The field starts with that address.",
      Demo: InternetAddressDemo,
      pros: [
        "Right as it is for a server in a cloud with a public address, the case the snippet's note on security groups is for.",
        "Behind your router while you're out, you change only the port it forwards.",
      ],
      cons: [
        "On the host's own network it's your router's address, which is what puzzled you: you type the computer's name instead.",
        "For a cloud server behind NAT, as in a private subnet, it's the NAT's address, which leads nowhere.",
        'The snippet still asks a server on the internet for it.',
      ],
      basis: "kubeadm's join command, with the control plane's address in it",
    },
    {
      letter: 'C',
      name: "Its name, with the internet's address a click away",
      summary:
        'The snippet prints both, the name first, as it does now. The field starts with the name, and the hint under it says what each address is, with the other a link that puts it in the field.',
      Demo: BothAddressesDemo,
      pros: [
        "Right as it is on the host's own network, and a click from right for a server in a cloud.",
        "Behind your router while you're out, it has your home's address ready: a click, and the port the router forwards.",
        'Says what each address is, where the line alone left you to work it out.',
      ],
      cons: [
        "The snippet still asks a server on the internet for the address, and prints a longer line, with an address that's wrong from many places.",
        'A hint to read and a choice to make, where A and B have one address.',
      ],
      basis: "Syncthing, which keeps where a device is apart from its key; VS Code's SSH hosts, whose address you can change",
    },
  ],
  recommendation:
    "C. Wherever the host is, the field is right as it is, or a click and a port from right, and the hint says what each address is, which the line alone never did. A is the one if you'd rather the snippet asked no one for an address: it's the simplest, at the cost of typing a cloud server's public address, and your home's when you're out.",
  wide: true,
};
