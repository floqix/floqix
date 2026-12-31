# PerformanceMonitor

The Performance page, which the sidebar's Performance row opens in the panel, in the chat's place, to find what makes the app slow, such as lag as you type, and to see what the event buses received. It reads every two seconds while it's open. From a design review, the user picked its sections sorted under tabs across its top, three of them each over one stretch of time. The fourth, Events, came later. It opens on the first:

- Responsiveness, what you felt since the page loaded or Clear:
  - Typing: how long your keys took to show, what that time went on (input delay, processing and presentation delay, the three parts of an interaction), and what rendered or ran meanwhile.
  - Long animation frames: the page's frames over 50 ms, as the browser's Long Animation Frames API reports them, and the code that ran in them.
  - React renders: how often each part of the app rendered, only under `npm run dev`, as React times renders only in its development build.
- Processes, what the app uses, live: CPU, in graphs of the whole system and of the app over two minutes; the CPU and memory of each of the app's processes and of each claude it started, with its child processes; and the main process, its event loop delay, its memory, and the IPC messages between it and the page since Clear.
- Setup, how the app runs, now: what of that costs speed, such as the dev server, DevTools or rendering without the GPU, and the page: its DOM elements, chats, animations and memory.
- Events, every event that the event buses have received (see "Events" below).

A tab's name has an indicator after it while a figure it leads with is worth a look, an orange triangle, or likely slows the app, a red circle, as its section colours that figure: Responsiveness for its keys' 95th percentile or its time in long animation frames, Processes for the main process's event loop delay, and Setup for what costs speed or how many DOM elements the page has.

What the page measures counts from when it loaded, or from Clear, so you can clear, use the app, and come back to see what was slow then. Clear leaves the events alone, so it isn't there on Events. Opening a session goes back to its chat.

- As the user asked, it's opened from the sidebar, and it measures what slows the UI: keys, frames, React renders, the main process and the app's setup. It shows no memory pressure or sessions.
- As the user asked, the app's CPU is a share of the whole system, so it matches the figure the system's own task manager gives for the app. It counts the app's own processes and each claude it started, with all of its child processes, the commands its tools run and what they start, apps included. What runs apart from a claude isn't counted: a process whose parent has ended, such as a server left running by a command that has ended, and one another program runs for it, such as a page in the browser or a Docker container. Nor are the app's own commands, such as ssh and docker for hosts. Node can't read another process's CPU or memory, so the claude processes are read with each system's own tool (see "Operating systems" in `app/ui/CLAUDE.md`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `events-tab.png`: the Performance page's Events tab in a wide window, its tabs masked.

## Events

As the user asked, a page of every event that goes into the event bus: a table with a row for each, with its type, whether it's still on the bus, and when it was received and removed. A click on a row opens a panel beside the table with the event's metadata, the details that its type has, as JSON. There are several buses, the app's own (see "The app's event bus" in `src/lib/CLAUDE.md`) and one on each host server, the local machine's too (see "The event bus" in `app/host/CLAUDE.md`), and it lists what goes into any of them. So a message you send has two rows, a `MessageSentEvent` as it goes on the app's bus and a `MessageReceivedEvent` as it goes on the host server's. A session's state has rows from both too, each a `SessionStateChangedEvent`: the app's has the ID of the session's tab, and the host server's the name of its claude's process.

- That's all it shows, as the user asked after a first review that had more: it isn't about how the hosts are. So the events of the app, the local machine, the containers and the SSH hosts are one list, which doesn't say where each came from, and there are no subscribers, session names or icons, and no search, filter or pause.
- From the second review, the user picked the panel, one event at a time, as the Hosts page has for a host. They turned down the JSON in every row, and the JSON under a row that you open. The first review is in the commit `5d2e86de`, and the second in `d9f96d5e`.
- An event stays in the table once it has left the bus, so its status is Removed, never Deleted. One that was on the bus as the app or its host server was killed has Unknown for when it was removed, as nobody knows.
- Those still on the bus come first, so one that nobody acknowledges stays in sight, then the rest, the newest first. A message whose session waits its turn is still on the bus, so it's among them. When the app reopens meanwhile, it gets another row, as its chat sends it again.
- The metadata has only the first 1,000 characters of a long string, such as a message's text, and none of an image's bytes, and says how long each was (see "The events it has received" in `app/host/CLAUDE.md`).
- Nothing deletes old events yet, as the user wants to work out themselves how those go. So the table lists the newest 100, and 100 more each time you ask, and the page stays quick however many there are. New events never push out the oldest that it lists.
- The rows that you read stay where they are as others come in over them, or as the panel narrows the table: the open one while it's in sight, or else the first in sight (`TablePlace`). Only at the top of the table do new ones push the others down. The browser's own scroll anchoring doesn't do this when the rows change height, so it's off on this tab.
- It reads every second while it's open (`BusEventReadings`). The main process reads the app's own events, asks each host for its (`HostClient.busEvents`), and puts them together (`BusEventReader`), and answers that nothing has changed when nothing has.
- A container or SSH host that's offline has the events that it last listed, and the tab doesn't say so, as the Hosts page does. One whose host server is from before it stored events has none until it's updated. "Some events may be missing" shows over the table, with why, only when the app or a host that it's connected to can't read its events, or when the local machine's host server isn't running.
- With an indicator on each of the other three, the four names just fit in the narrowest window. A fifth tab or a longer name would need another layout.
