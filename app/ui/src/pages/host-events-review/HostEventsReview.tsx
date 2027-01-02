import type { Review } from '@/lib/interfaces/Review';
import { OwnPageDemo } from './components/OwnPageDemo';
import { PanelDemo } from './components/PanelDemo';
import { SectionDemo } from './components/SectionDemo';
import { TabsDemo } from './components/TabsDemo';

// A design review: how a host's page shows the events of that host's own event bus, which the
// Performance page's Events tab has in one list with those of every other bus. Four options, each a
// working demo of the page over made-up hosts.
export const review: Review = {
  title: "A host's events on its page",
  wide: true,
  intro:
    "Yes, each host has its own event bus. Your local machine, every container, and every SSH host run a host server, which has an event bus and keeps the events that it receives. Floqix has one more, for the app itself, which isn't on any host. Performance's Events tab puts them all in one list, and doesn't say which host an event is from. So how should a host's page show the events of that host alone? You can use each of the four options below. A, B, and C have the table, the metadata panel, and Refresh as you picked them for Performance, and D has a shorter list. Above each demo, pick the host that it shows, such as one that's offline. The hosts and their events are made up, and nothing you press changes anything in Floqix.",
  research: [
    {
      name: 'Floqix itself',
      what: "Performance's list sorts the events by time, but each time comes from the clock of the machine that the event is from. Where two clocks differ, events can end up in the wrong order. A host's own list has only one clock.",
    },
    {
      name: "A host's event bus",
      what: "It receives an event when a message gets to a session on that host, and each time a session's state changes: running, waiting for you, done, or exited. Each leaves the bus within milliseconds, so nearly every status says Removed. That's why D's list leaves the status out.",
    },
    {
      name: 'Cloudscape',
      what: "Amazon's design system puts everything about one resource on one page, in sections. For a list of more than ten items, the section has the first five and a link to a page with all of them: A and C in one. A stays on one page instead, with ten events at first and Show older for more.",
      url: 'https://cloudscape.design/patterns/resource-management/details/details-page/',
    },
    {
      name: 'Nomad',
      what: "Each machine in a cluster has a page, and the machine's events are a section of it, as in A.",
      url: 'https://github.com/hashicorp/nomad/blob/main/ui/app/templates/clients/client/index.hbs',
    },
    {
      name: 'Rancher',
      what: "Each machine in a cluster has a page with tabs, and one of them has the machine's recent events, as in B.",
      url: 'https://github.com/rancher/dashboard/blob/master/shell/components/form/ResourceTabs/index.vue',
    },
    {
      name: 'GOV.UK',
      what: 'Tabs hide what they hold, and not everyone notices them, so its design system says to try without tabs first, such as one page with headings. That speaks for A over B.',
      url: 'https://design-system.service.gov.uk/components/tabs/',
    },
    {
      name: 'Nielsen Norman Group',
      what: "Tabs suit what people don't need to see at the same time. Here they may want both: with Low memory picked, Health says what's wrong, and the events say which turns were cut off.",
      url: 'https://www.nngroup.com/articles/tabs-used-right/',
    },
    {
      name: 'Home Assistant',
      what: "A device's page shows what the device did in the last 24 hours, with a link to a page that goes back further. C has the link, and only the time of the last event.",
      url: 'https://github.com/home-assistant/frontend/blob/dev/src/panels/config/devices/ha-config-device-page.ts',
    },
    {
      name: 'Cloudscape, on side panels',
      what: "They're for what helps but isn't essential, and people find them only by an icon. So the button in D has a word beside its icon, though you still have to notice it.",
      url: 'https://cloudscape.design/patterns/general/secondary-panels/',
    },
    {
      name: 'MongoDB Atlas',
      what: "It has one list for the events of every machine. Customers asked to filter it by machine, as filtering by cluster showed one of them only 5 of the 14 events of an upgrade. So one list of everything isn't enough to see what happened on one host.",
      url: 'https://feedback.mongodb.com/ideas/CUSTOMER-I-8683',
    },
    {
      name: 'Proxmox VE',
      what: 'It has both: one list of the latest tasks on all machines, and the full history of each machine with that machine. So a list on each host and one for all of them can go together.',
      url: 'https://pve.proxmox.com/pve-docs/chapter-pve-gui.html',
    },
    {
      name: 'Azure',
      what: 'It has one list, which opens filtered when you come from a resource. You wanted no filter on the events, so I left that out.',
      url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A section under Health',
      summary: "Event bus is the last section on the host's page. It lists the ten newest events, and Show older lists more. A click on an event opens its metadata in a panel beside the page.",
      Demo: SectionDemo,
      pros: [
        'Everything about the host stays on one page, as you picked for it.',
        'You see Health and the events together, so one can explain the other.',
        "It's the least that's new: the table, the panel, and Refresh come from Performance.",
      ],
      cons: [
        'Health comes first, so you scroll to the events unless the window is tall.',
        'The page gets two buttons that sound alike: Check again for Health, and Refresh for the events.',
        'Floqix reads the events each time you open a host, even when you only want its health.',
      ],
      basis: "your pick for the host's page, and Nomad",
    },
    {
      letter: 'B',
      name: 'Two tabs, Health and Events',
      summary: "Under Status and Version, the page gets two tabs. It opens on Health, and Events has the full table. While a check fails, Health's tab has a red icon, so you see it from Events too.",
      Demo: TabsDemo,
      pros: [
        'Health looks as it does now, and the events start high on the page.',
        'Floqix reads the events only once you open their tab.',
        "A project's page has tabs too, and there's room for a third one.",
      ],
      cons: [
        "You can't see Health and the events at the same time.",
        "Until you open Events, nothing says what's in it.",
        'You turned tabs down for this page before, though those were for health, sessions, and projects.',
      ],
      basis: "Rancher, and the tabs on a project's page",
    },
    {
      letter: 'C',
      name: 'A page for the event bus',
      summary: "Beside Status and Version, Event bus says how long ago the last event came in. The link under it opens the host's event bus on a page of its own, where the host's name, at the top, goes back.",
      Demo: OwnPageDemo,
      pros: [
        "The host's page keeps to the host's stats, as you asked, and the time of the last event is one of them.",
        'The events get a whole page, with room for more about the event bus later.',
      ],
      cons: [
        'It takes one more click, and adds a level: Hosts, then the host, then its event bus.',
        'You never see Health and the events together.',
        'Floqix still reads the events each time you open a host, to say when the last one came in.',
      ],
      basis: 'Home Assistant',
    },
    {
      letter: 'D',
      name: 'A panel beside Health',
      summary: "Events, at the page's top right, opens a side panel that lists the host's events. A click on one shows its metadata in the same panel, and All events goes back to the list.",
      Demo: PanelDemo,
      pros: [
        'Health and the events are side by side, with nothing to scroll past.',
        'The page stays as it is now until you press Events.',
        "A chat's side panel opens from the same corner.",
      ],
      cons: [
        'You have to notice the button, as nothing else on the page mentions events.',
        "The list has room only for an event's type and time, and the metadata takes the list's place.",
        'In a narrow window, the panel covers the page.',
      ],
      basis: "the chat's side panel",
    },
  ],
  recommendation:
    "A. You picked one page with everything about a host on it, and its events belong there too. They also help most beside Health: pick Low memory, and Health says what's wrong, while the metadata of the three newest events says that claude exited in three sessions. Ten events at first keep the page short. Pick C instead if you want the host's page to keep to its stats. One thing to settle, whichever you pick: what should Performance's Events tab show then? I'd keep only the app's own event bus there, so that each bus shows in one place. The tab could also stay as it is, as the one list where you see a message leave the app and then get to its host. Or it could go, and your local machine's page would show the app's event bus under its own.",
};
