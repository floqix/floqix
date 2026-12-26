import type { Review } from '@/lib/interfaces/Review';
import { LogDemo } from './components/log-demo/LogDemo';
import { SearchDemo } from './components/search-demo/SearchDemo';
import { TableDemo } from './components/TableDemo';
import { TimelineDemo } from './components/timeline-demo/TimelineDemo';

// How the Performance page shows every event that goes into the event bus (see "The event bus" in
// host/CLAUDE.md), without the subscribers, as the user asked.
export const review: Review = {
  title: 'The events on the event bus',
  wide: true,
  intro:
    "You asked for a page under Performance that shows every event going into the event bus, without the subscribers. I took that as a fourth tab, Events, on the page that Performance in the sidebar opens. The options differ in how you read the events: in a plain table, in a table you search and open, in a log, or on a timeline. Each host has an event bus of its own, so the tab puts the events of all your hosts together. The bus keeps nothing, as you asked, so the app would keep the latest 1,000 itself, until you press Clear or close it. Each container and SSH host would need one update before its events show, as lab does in Hosts with problems. The hosts, sessions and events here are made up, and the bus doesn't carry commits or pull requests yet: Later types too shows how each option would take them in.",
  research: [
    {
      name: 'This app',
      what: "Hosts and Skills open what you click in a panel beside the list, and Tasks has Show and a search over its table: B does the same. A chat follows its end until you scroll up: C does that. This page's own tables have nothing to click: A is one of them.",
    },
    {
      name: 'Home Assistant',
      what: 'The closest match in a product many people use: a tab of its tools listens to the events it fires. You enter an event type, or ask for all of them, and it keeps the latest 100, with a text filter and buttons to stop listening and to clear them.',
      url: 'https://www.home-assistant.io/docs/tools/dev-tools/',
    },
    {
      name: 'PubSub MFE',
      what: 'Its browser panel for a publish and subscribe bus opens on a live table of every message, with its time, topic, source and a preview of what it carries, which you filter by topic or source.',
      url: 'https://belyas.github.io/pubsub-mfe-docs/integrations/devtools.html',
    },
    {
      name: 'CopilotKit',
      what: "Lists an agent's events by time, type and a short summary, with filters and a search, and shows all of the one you click in a panel. B is closest to this.",
      url: 'https://docs.copilotkit.ai/troubleshooting/event-inspector',
    },
    {
      name: 'VS Code',
      what: "Its preview of a log of what an agent did has the same list and filters, but opens an event in place, as C does. It also warns that “Capture is not retroactive”, which holds here: the app has only what came while it was open.",
      url: 'https://code.visualstudio.com/docs/agents/agent-troubleshooting/chat-debug-view',
    },
    {
      name: 'Laravel Telescope',
      what: "Unless you have it load new entries by itself, it leaves the list alone as they come: a row at the top loads them when you're ready. B does that while you read.",
      url: 'https://github.com/laravel/telescope/blob/5.x/resources/js/components/IndexScreen.vue',
    },
    {
      name: 'Amazon CloudWatch',
      what: 'Live Tail pauses as soon as you click in the events, so what you want to read stays put.',
      url: 'https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs_LiveTail.html',
    },
    {
      name: 'Grafana',
      what: 'Goes the other way in its live logs: the newest at the bottom, and scrolling pauses them. C does the same.',
      url: 'https://grafana.com/docs/grafana/latest/visualizations/explore/logs-integration/',
    },
    {
      name: 'Temporal',
      what: "Shows a workflow's history in a table and on a timeline, where related events are joined in a bar as long as they took, so you see what ran at the same time. D does that for sessions.",
      url: 'https://temporal.io/blog/lets-visualize-a-workflow',
    },
    {
      name: 'WCAG',
      what: 'Asks that you can pause, stop or hide what updates by itself beside other content. B has Pause, and C holds still once you scroll up.',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html',
    },
    {
      name: 'CloudEvents',
      what: "This specification for describing events calls what kind an event is its type, and what it's about its subject, so those are the words used here.",
      url: 'https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Every event in a table',
      summary:
        "The table this page already uses, with a row for each event, the newest at the top: what happened, what it's about, and when. Nothing in it opens. It's the closest to what you asked for, and the least to build.",
      Demo: TableDemo,
      pros: [
        "The least to build: the page's table, as it is.",
        'Nothing to learn, as all it shows is in the rows.',
        'It can grow into B later, and nothing of it would be thrown away.',
      ],
      cons: [
        "You can't find one session's events but by eye, and sessions that work at the same time mix theirs.",
        "It has no room for all of an event: its process, its session's ID and the milliseconds are left out.",
        'While you read the top rows, new events push them down, and nothing pauses that.',
      ],
      basis: "the tables on Floqix's Performance page",
    },
    {
      letter: 'B',
      name: 'A table you can search and open',
      summary:
        'The same list, with one line to an event. Search it, or choose types and hosts under Show, as on Tasks. Click an event to read every field of it in a panel beside the list, as on Hosts.',
      Demo: SearchDemo,
      pros: [
        "Finds what you did among the rest: search for the session, or press Only this session in an event's panel.",
        'Shows every field as it was published, which is what you need while you add a type of event.',
        'Holds still while you read: new events wait behind a button.',
        'Grows with the bus, as Show lists each new type by itself.',
      ],
      cons: [
        'The most controls, for a bus that has two types of event today.',
        'More to build than A: the search, Show, Pause and the panel.',
        'In a narrow window the panel covers the list, as on Hosts.',
      ],
      basis: "CopilotKit's event inspector, and Floqix's Hosts and Tasks pages",
    },
    {
      letter: 'C',
      name: 'A log',
      summary:
        "Each event on a line as it was published, with its class's name and its states as the code has them, and the newest at the bottom. It follows its end until you scroll up. Click a line to open its JSON in place.",
      Demo: LogDemo,
      pros: [
        'Reads in the order things happened, to the millisecond, so what caused something comes before it.',
        'Has the names the code has, so there is nothing to translate as you debug.',
        'Several events can be open at once, to compare them.',
      ],
      cons: [
        "Its words are the code's, such as requires_action, not the app's.",
        'Unlike anything else on the page: it scrolls in a box of its own, and reads from the bottom.',
        'The lines are dense, so it takes the search to follow one session.',
      ],
      basis: "Grafana's live logs, and a chat in Floqix",
    },
    {
      letter: 'D',
      name: 'A timeline over the table',
      summary:
        'A lane for each session shows when it was running, waited for you or was idle, over the last hour or as far back as you like. Pick a bar to read the event that began it. The table from A is under it.',
      Demo: TimelineDemo,
      pros: [
        "Shows what no list does: what ran at the same time, and for how long. That's what you'd check a project's concurrency limit against.",
        'A session that has waited for you for an hour stands out.',
        'Has all of A as well.',
      ],
      cons: [
        'The most to build, and to keep right.',
        'It suits session states. Any other type of event is only an icon in a lane of its own.',
        'Events a few milliseconds apart fall on the same spot, so you still need the table for those.',
        'It comes close to a list of sessions, which you kept off this page.',
      ],
      basis: "Temporal's timeline",
    },
  ],
  recommendation:
    "B. What you'd come here for is to do something in a session, then see whether its event went in, and what was in it. With several sessions at work, that takes a search and a look inside the event, and A and D have neither. C has both, but it's a second way of reading on a page of tables, in words that only the code uses. If you'd rather start small, take A: B is the same list with more you can do to it, so you can go from one to the other without starting again. D's timeline could go over B's table later, once the concurrency limit works through the bus, as that's when it's worth building.",
};
