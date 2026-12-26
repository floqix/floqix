import type { Review } from '@/lib/interfaces/Review';
import { InRowDemo } from './components/InRowDemo';
import { PanelDemo } from './components/panel-demo/PanelDemo';
import { UnderRowDemo } from './components/UnderRowDemo';

// How the Performance page lists every event that the event bus has received (see "The event bus"
// in host/CLAUDE.md). As the user asked, it shows an event's type, whether it's still on the bus,
// when it was received and removed, and its metadata, and nothing about hosts or subscribers. So the
// options have the same table, and differ in where you read the metadata.
export const review: Review = {
  title: 'The events on the event bus',
  wide: true,
  intro:
    "An Events tab on the Performance page, with what you asked for: each event's type, whether it's still on the bus, when it was received, when it was removed, and its metadata, as JSON. The options have the same table, and differ only in where you read the metadata. The bus removes an event once everything that subscribes to it has handled it. Nothing subscribes to session events yet, so for now each would be removed the moment it's received. Its row stays in the table until you've worked out how old events are deleted, so its status says Removed rather than Deleted. The events here are made up, and More types adds some that the bus doesn't have yet.",
  research: [
    {
      name: 'This app',
      what: "The Performance page's own tables have nothing to click: A does the same. What Claude did in a chat opens in place: B does that. Hosts and Skills open what you click in a panel beside the list: C does that.",
    },
    {
      name: 'Supabase Queues',
      what: "The closest match. It lists a queue's messages, each with when it was added, whether it's still available or when it was archived, and its payload as JSON in the row. Clicking one also shows its JSON in a panel beside the list, a field to a line.",
      url: 'https://github.com/supabase/supabase/blob/master/apps/studio/components/interfaces/Integrations/Queues/SingleQueue/QueueDataGrid.tsx',
    },
    {
      name: 'PGMQ',
      what: 'The message queue that Supabase Queues runs on. Archiving a message takes it off the queue but keeps a record of it, with when it was queued, when it was archived, and the message as JSON. The page needs the same kind of record, as the bus keeps nothing itself.',
      url: 'https://github.com/pgmq/pgmq/blob/main/pgmq-extension/README.md#archive-a-message',
    },
    {
      name: 'Laravel Horizon',
      what: 'Lists the jobs it has completed with when each was queued and completed. The data of a job, as JSON, is on a page of its own that a click opens.',
      url: 'https://github.com/laravel/horizon/blob/5.x/resources/js/screens/recentJobs/index.vue',
    },
    {
      name: 'Carbon',
      what: "IBM's design system keeps rows that expand for supplementary information, and suggests a page or a side panel once that gets cramped. Metadata is more than supplementary here, as it's what tells most events apart.",
      url: 'https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The JSON in every row',
      summary: "Each event's metadata is in its row, under the rest, always in sight. Nothing opens.",
      Demo: InRowDemo,
      pros: [
        'All five things you asked for are in sight at once.',
        'You can tell events apart as you scroll. Most are of the same type, and only the metadata says which session and which state.',
        'The least to build.',
      ],
      cons: ['A row takes three lines, so about half as many events fit on the screen as in B and C.', 'An event with a lot of metadata makes a tall row.'],
      basis: "Supabase Queues' list, and the tables on Floqix's Performance page",
    },
    {
      letter: 'B',
      name: 'The JSON under a row you open',
      summary: 'Each event is one line. Click it, and its metadata opens under it, with a line to each field and a button that copies it.',
      Demo: UnderRowDemo,
      pros: [
        'Fits the most events on the screen, so you can run down their statuses and dates.',
        'A field to a line is easier to read, however much metadata there is.',
        'Several can be open at once, to compare them.',
      ],
      cons: ['Until you open them, session events look the same but for their dates, so you may open several to find yours.'],
      basis: 'the steps in a chat in Floqix',
    },
    {
      letter: 'C',
      name: 'The JSON in a panel beside the table',
      summary: "Each event is one line. Click it, and its metadata shows in a panel beside the table, as a host's details do on Hosts.",
      Demo: PanelDemo,
      pros: ['Going from one event to the next, you read the metadata in the same place.', 'Works as Hosts and Skills do.', 'Has room for any amount of metadata.'],
      cons: [
        'Until you open them, session events look the same, as in B, and only one can be open at a time.',
        "The panel takes the room of two columns, so the dates move under the type while it's open. In a narrow window it covers the table.",
        'The most to build.',
      ],
      basis: "Supabase Queues' panel, and Floqix's Hosts page",
    },
  ],
  recommendation:
    "A. You asked for five things about each event, and it's the only one that shows all five without a click. The metadata is also what tells events apart: nearly all of them are SessionStateChangedEvent today, so B and C give you a list of rows that look alike. JSON is the right format for it: each type has fields of its own, and JSON shows any of them, so a new type needs nothing built for it. If later types carry much more metadata, going from A to B is a small change.",
};
