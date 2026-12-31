import type { Review } from '@/lib/interfaces/Review';
import { FollowDemo } from './components/FollowDemo';
import { HoldDemo } from './components/HoldDemo';
import { LiveDemo } from './components/LiveDemo';
import { RefreshDemo } from './components/RefreshDemo';

// A design review: how you know that the Performance page's Events tab shows the latest events, and
// how you get them when it doesn't. Four options, each a working demo of the page over made-up event
// buses.
export const review: Review = {
  wide: true,
  title: 'Refreshing the Events tab',
  intro:
    "The Events tab already reads the events again every second while it's open. It just never says so: after a quiet minute, a table that's up to date looks the same as one that's stuck. These are four ways to know that you're looking at the latest events, and to get them when you aren't. I took refresh to mean that, not a new look for the page. Every demo starts from the same made-up events. Above each, you can send a message, which causes four events, or pick another situation, such as an SSH host that's offline. None has a pause, as you wanted none on this tab, and none lets you choose how often it reads, as every second is often enough.",
  research: [
    {
      name: 'Floqix itself',
      what: "The Processes tab says Live, a host's page says when the host was last checked beside Check again, and a chat has a button back to the latest message once you scroll up. A, B, and D each build on one of these.",
    },
    {
      name: 'Apple',
      what: "People like being able to refresh, its guidelines say, but shouldn't have to start every update themselves. So in all four, Floqix goes on reading by itself.",
      url: 'https://developer.apple.com/design/human-interface-guidelines/progress-indicators',
    },
    {
      name: 'Don Norman',
      what: "The trouble with automation is that it gives too little feedback, he wrote in 1990. That's this tab's trouble too. A and D say how long ago the last event came in, so quiet doesn't look like stuck.",
      url: 'https://jnd.org/problem-of-automation-inappropriate-feedback-and-interaction-not-over-automation/',
    },
    {
      name: 'Bach and others',
      what: 'Of the 144 dashboards they studied, 64% say when their data was last updated. B always does, and A and D do once the table falls behind.',
      url: 'https://arxiv.org/abs/2205.00757',
    },
    {
      name: 'Cloudscape',
      what: "This design system puts a table's refresh button in the table's header, keeps the old rows in sight meanwhile, and then says when the data was last updated. B does the same.",
      url: 'https://cloudscape.design/patterns/general/loading-and-refreshing/',
    },
    {
      name: 'Adar, Tan, and Teevan',
      what: "Their paper on deception in software covers placebo buttons, which make you feel in control when you aren't. B's Refresh comes close to one: the table is rarely more than a second old, so nearly every press finds nothing.",
      url: 'https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/chi13-deception.pdf',
    },
    {
      name: 'WCAG 2.2.2',
      what: "What updates by itself beside other content needs a way to pause, stop, or hide it, or to set how often it updates, unless updating is essential. C comes closest, as no row comes in until you ask. The others only keep the rows you're reading in place.",
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html',
    },
    {
      name: 'WCAG technique G76',
      what: "It has people ask for an update, instead of updating by itself. That's C, and the opposite of what Apple advises, so the choice is whether you mostly watch this page or read it.",
      url: 'https://www.w3.org/WAI/WCAG22/Techniques/general/G76',
    },
    {
      name: 'web.dev',
      what: "When content shifts by itself, people lose their place or click the wrong thing. In every option, the rows you're reading stay where they are, as they do now, and neither C's bar nor D's button pushes the table down.",
      url: 'https://web.dev/articles/cls',
    },
    {
      name: 'Nielsen Norman Group',
      what: "People miss changes far from where they're looking. Rows light up as they come in, but you can't see that once you've scrolled down, which is what D's button is for.",
      url: 'https://www.nngroup.com/articles/change-blindness-definition/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Live, and it says so',
      summary: "The heading says Live, and how long ago the last event came in. Once reading fails, it says when the table was last updated instead. There's nothing to press.",
      Demo: LiveDemo,
      pros: [
        "It's the smallest change: a few words in the heading.",
        'A quiet table no longer looks stuck: Live, last event 12m ago.',
        'The Processes tab says Live too.',
      ],
      cons: [
        "Once you scroll down, the status is out of sight, and nothing tells you that events came in above.",
        "If you doubt it, there's nothing to press.",
      ],
      basis: 'the Processes tab, and Don Norman on feedback',
    },
    {
      letter: 'B',
      name: 'A Refresh button',
      summary:
        'The heading says when the table was last updated, beside a Refresh button. Refresh reads the events at once, tries an offline container or SSH host again, and says what it found. The table still updates by itself.',
      Demo: RefreshDemo,
      pros: [
        "Everyone knows what a Refresh button does, and it's there when you doubt what you see.",
        'It answers you: No new events, or 3 new events.',
        'It helps while a container or an SSH host is offline, as Floqix can wait up to a minute before it tries again by itself.',
      ],
      cons: [
        'Nearly every press finds nothing, as the table is rarely more than a second old.',
        "The button suggests that you have to press it, and you don't.",
        "Like A's status, it's out of sight once you scroll down.",
      ],
      basis: "a host's page, with its Check again, and Cloudscape",
    },
    {
      letter: 'C',
      name: 'New events wait for you',
      summary: 'The table holds still. When events come in, a button over it says how many, and shows them when you press it. It stays in sight as you scroll.',
      Demo: HoldDemo,
      pros: [
        'Nothing moves while you read, or while you aim at a row.',
        "It says when there's nothing new, too.",
        'It comes closest to what WCAG asks of content that updates by itself.',
      ],
      cons: [
        'While you watch a session work, every few events take a click.',
        'The table is behind until you press the button.',
        "It's close to the pause you didn't want.",
      ],
      basis: 'WCAG technique G76, and the Show older button under the table',
    },
    {
      letter: 'D',
      name: "Live, plus a button to what's new",
      summary:
        "At the top, it works as A does. Once you've scrolled down or opened an event, what you're reading stays where it is. When events come in above it, out of sight, a button says how many, and goes to them when you press it.",
      Demo: FollowDemo,
      pros: [
        'It answers the question wherever you are in the table, not only at the top.',
        "There's nothing to press while you watch, and nothing moves while you read.",
        'It works as a chat does, which follows along until you scroll up, then offers a way back.',
      ],
      cons: [
        "The button covers part of a row while it's there.",
        'At the top, each event that comes in still pushes the rows down.',
        "It's the most to build of the four, if not by much.",
      ],
      basis: "the chat's button back to the latest message, and Nielsen Norman Group on missed changes",
    },
  ],
  recommendation:
    "D. What this tab lacks is a word to say that it's live, and A adds it. But A says it in the heading, which is gone once you scroll down, and that's when new events come in out of sight. D's button covers that, and it's only there when there's something to see. I'd leave out Refresh: nearly every press would find nothing, and while a container or an SSH host is offline, the row that says so has a Reconnect button. Pick B if you'd rather have something to press, or C if you mostly read old events and seldom watch new ones come in. One thing to settle whichever you pick: should this tab say when a container or an SSH host is offline? Every demo does, as SSH host offline shows. You wanted to leave how the hosts are to the Hosts page, but a table that says Live has to say what it's missing.",
};
