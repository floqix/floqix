import type { Review } from '@/lib/interfaces/Review';
import { CommandFirstDemo } from './components/CommandFirstDemo';
import { LiveChecksDemo } from './components/LiveChecksDemo';
import { WaitingLineDemo } from './components/WaitingLineDemo';

// How Add a host connects to an SSH host by itself, with no Connect button, on the page that
// shows the command to run there.
export const review: Review = {
  title: 'Add a host, without a Connect button',
  intro:
    'Today you enter the address, run the command on the host, then come back and press Connect. In each option here, the app keeps trying from the page with the command on it, and goes on by itself once the command has run. What follows, installing what Claude needs and signing in, stays as it is. The hosts are mocks: the buttons beside each demo stand for what you do outside the app.',
  research: [
    {
      name: 'Floqix',
      what: 'Add a container already works this way: you run one command on the remote host, and the app looks for the container for as long as the page is open.',
    },
    {
      name: 'Tailscale',
      what: 'Adding your first device has no connect button in the browser: “Once you are authenticated, the device will appear in the browser window.”',
      url: 'https://tailscale.com/docs/how-to/quickstart',
    },
    {
      name: 'Cloudflare Tunnel',
      what: 'You run a copied command on your server and “wait for the tunnel to connect”. Then you still select Continue.',
      url: 'https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel',
    },
    {
      name: 'OAuth device sign-in',
      what: 'While you enter a code in your browser, the device “continuously polls” until you finish, every 5 seconds unless the server says otherwise.',
      url: 'https://www.rfc-editor.org/rfc/rfc8628',
    },
    {
      name: 'fail2ban',
      what: 'The limit on how often the app can try. By default it bans an address for 10 minutes after 5 failed logins within 10 minutes, and until the command has run, each login the app tries is a failed one.',
      url: 'https://github.com/fail2ban/fail2ban/blob/1.1.0/config/jail.conf',
    },
    {
      name: 'OpenSSH',
      what: 'Has a limit of its own, on by default in recent versions: failed logins add up to a time during which it refuses that address.',
      url: 'https://man.openbsd.org/sshd_config',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'A waiting line under the command',
      summary: 'Today’s two steps, without the button. The address says at its end whether the host answers, and one line under the command says what the app is waiting for. Both steps then tick themselves off.',
      Demo: WaitingLineDemo,
      pros: ['Works as Add a container does, so there’s one way to learn.', 'The smallest change to the page.', 'You can enter the address and run the command in either order.'],
      cons: ['The line doesn’t say when the app next tries, so a wait can seem longer than it is.', 'If you enter the address first, the app has to space out its logins until the command has run.'],
      basis: 'Add a container, and Tailscale',
    },
    {
      letter: 'B',
      name: 'Live checks',
      summary: 'A third step lists what the app checks: reaching the host, logging in and verifying the pairing code. It counts down to the next login, and Check now tries at once.',
      Demo: LiveChecksDemo,
      pros: ['Shows exactly where it’s stuck, which helps most with firewalls and wrong ports.', 'The countdown explains the wait between logins.'],
      cons: ['The tallest page, for a wait that’s usually short.', 'Check now brings back a button, though an optional one, and each press is a login that counts towards a ban.', 'Repeats what the Connect chapter shows right after.'],
      basis: 'OAuth device sign-in’s steady polling, with its state on show',
    },
    {
      letter: 'C',
      name: 'The command first',
      summary: 'The steps swap places, as nothing in the command depends on the address. You run it, it prints the host’s addresses, and entering one connects.',
      Demo: CommandFirstDemo,
      pros: ['The command has usually run before the app’s first login, so it connects at once, with next to no risk of a ban.', 'The host tells you its addresses, so there’s less to look up.'],
      cons: ['The opposite order to Add a container.', 'A wrong address shows only after you’ve been to the host.', 'Behind NAT, the addresses the host prints may not be ones you can reach it at.', 'The script on floqix.com has to change to print them.'],
      basis: 'Cloudflare Tunnel, where the command comes first',
    },
  ],
  recommendation:
    'A. It’s what you asked for, and it matches Add a container. Whichever you pick, the app shouldn’t simply log in every few seconds. I’d check every 2 seconds whether the host answers, which isn’t a login. I’d start logging in only once you’ve copied the command, try a few times in the first minute, and then no more than 4 times in any 10 minutes. Coming back to the Floqix window would use one of those tries at once. The price is that if you take several minutes to run the command and don’t come back to the window, connecting can take a few minutes more. The demos try every 6 seconds, so you don’t have to wait.',
};
