import type { Review } from '@/lib/interfaces/Review';
import { ReconnectDemo } from './components/reconnect-demo/ReconnectDemo';
import './lib/demoClipboard';

// The review of getting a container or an SSH host that has failed working again from the Hosts
// page, with one sign that something is wrong and the dialog that added it.
export const review: Review = {
  title: 'Reconnecting a container or host from the Hosts page',
  wide: true,
  intro:
    "You asked for one simple sign that something is wrong, whatever it is, and a way to reconnect that reuses the UI for adding a connection. So this is one design, and it adds no new UI. Whatever is wrong, the page says Offline, with Reconnect beside it. Reconnect opens the dialog you added that container or host with, its address filled in. What still works ticks itself off, so the dialog stops at the step that needs you. It's drawn with the steps you picked for T-26, which isn't merged yet.",
  research: [
    {
      name: 'This app',
      what: "Adding a container or host again at the same address already keeps its projects, and starts one that has stopped. So the dialog that adds a connection can already repair one: there's just no button that opens it for that.",
    },
    {
      name: 'Zapier',
      what: "In its list of connections, one that stopped working says Expired, with Reconnect beside it. That leads to the same steps as connecting it the first time: “Follow the instructions to connect your app account.”",
      url: 'https://help.zapier.com/hc/en-us/articles/8496290788109',
    },
    {
      name: 'Plaid',
      what: "Banking apps connect your bank through its dialog. “When access to an existing Item stops working”, an Item being a connection, they open that same dialog on it again.",
      url: 'https://plaid.com/docs/link/update-mode/',
    },
    {
      name: 'Claude Code',
      what: 'Uses the same word: /mcp has Reconnect, for “a connected or failed server” alike.',
      url: 'https://code.claude.com/docs/en/mcp',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Offline, and Reconnect opens the dialog you added it with',
      summary:
        "Offline takes the place of Not set up, Not installed and Signed out, and Reconnect that of Retry, Install and Sign in. A host's side panel has both too, in place of its own sign-in. The command shows only when the app can't connect by itself. Something else is wrong with each of the four below, so try Reconnect on them all.",
      Demo: ReconnectDemo,
      pros: [
        'One word and one button, whatever is wrong, the same for containers and SSH hosts.',
        'Nothing new to learn: the dot, the button, the dialog, its steps, the command and the sign-in are all in the app already.',
        "The dialog shows what's wrong without a word about it: it's the first step without a green check.",
        "Often there's nothing to do: a stopped container on your local machine starts by itself.",
        'If its address changed, you type the new one in the first step, and it keeps its projects. Added again today, it would be a new one, without them.',
        'Whatever changes in adding a container or host changes here too.',
      ],
      cons: [
        "The row doesn't say what's wrong until you click Reconnect.",
        "Offline isn't quite right when only the sign-in was rejected, as the app still reaches that host.",
        'Signing in and installing Claude Code take a click more than now, as their buttons go from the row.',
        "If there's a newer version, the command updates a container too, as Update does: what Claude installed there with sudo is lost.",
        "When it needs nothing from you, there's still a dialog to close.",
      ],
      basis: "Zapier's connections, and this app's own Add a container and Update dialogs",
    },
  ],
  recommendation:
    "Build it. On screen it takes little: fewer words and buttons in the row, and the dialog opened on a container or host you already have. Behind it, three things are missing. A chat that gets a 401, as yours did, has to turn its row Offline: today the page still says Connected. A remote one has to be tried with the key it already has before the dialog shows the command, which it now does every time. And the last step has to check the sign-in with Anthropic, as Claude Code says it's signed in even after Anthropic rejects it.",
};
