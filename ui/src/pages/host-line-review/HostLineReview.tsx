import type { Review } from '@/lib/interfaces/Review';
import { HostLineDemo } from './components/host-line-demo/HostLineDemo';

// The design review of how Add a host splits the line a host's snippet printed into its
// address, its port and its key (see src/pages/CLAUDE.md).
export const review: Review = {
  title: "Splitting a host's line into its address, port and key",
  intro:
    "As you asked, pasting the line a host's snippet printed into Add a host now splits it in place: the Address field keeps only the address, a Port field comes in beside it, and under them shows the SSH key the app will trust there, with the user it signs in as, for you to check. The address and the port are where the app connects to the container's SSH server, and you set them to whatever this computer reaches the host at: behind NAT or a firewall, only you know that, so the snippet doesn't guess. It stops asking the internet for an address, and prints the host's name alone, which the field starts with. The app then connects at just that address, on that port, rather than at every address the line used to hold at once. The demo opens with the line already pasted: change the address or the port, and press Add host, which pretends to reach the host from your laptop, as the app would. Start over empties the field, to copy the line and paste it yourself. The same fields come in New host's third step.",
  research: [
    {
      name: 'Docker Swarm',
      what: "docker swarm init advertises the computer's address to the others, and picks it itself only when the computer has one: with several, it stops and asks you to name it, with --advertise-addr.",
      url: 'https://docs.docker.com/reference/cli/docker/swarm/init/',
    },
    {
      name: 'Coolify',
      what: 'Adds a server from its IP address or domain, the port and user SSH signs in with, and a private key, each a field of its own.',
      url: 'https://coolify.io/docs/core/infrastructure/servers/add-server',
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
      name: 'kubeadm',
      what: "kubeadm init ends by printing the command that joins another computer: the control plane's address and port, then a hash of its CA's key, which the joining computer checks the control plane against before it trusts it.",
      url: 'https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/',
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
      name: 'An address and a port to confirm',
      summary:
        'The snippet prints claude@my-pc:2222 and the key. Pasted, the line becomes the Address field, holding my-pc, and the Port field, holding 2222, both yours to change, with the SSH key under them, to check.',
      Demo: HostLineDemo,
      pros: [
        "Nothing guessed: the snippet prints the host's own name, and the app connects where you say.",
        'One address and one port: what the app does is what the fields say.',
        "Right as it is on the host's own network.",
      ],
      cons: [
        'Behind NAT, or for a server in a cloud, you type the address and the port that reach it yourself.',
        "A name only the host's own network knows, as a cloud server's is, fails until you change it.",
      ],
      basis: "Coolify's address and port fields; Docker Swarm, which won't pick an address for you",
    },
  ],
  recommendation: 'This, as you described it: the address and the port are yours to set, and the snippet only says where it set the SSH server up.',
  wide: true,
};
