# PerformanceMonitor

The Performance page, which the sidebar's Performance row opens in the panel, in the chat's place, to find what makes the app slow, such as lag as you type. It reads every two seconds while it's open. From a design review, the user picked its sections sorted under three tabs across its top, as a task manager has them, each over one stretch of time. It opens on the first:

- Responsiveness, what you felt since the page loaded or Clear:
  - Typing: how long your keys took to show, what that time went on (input delay, processing and presentation delay, the three parts of an interaction), and what rendered or ran meanwhile.
  - Long animation frames: the page's frames over 50 ms, as the browser's Long Animation Frames API reports them, and the code that ran in them.
  - React renders: how often each part of the app rendered, only under `npm run dev`, as React times renders only in its development build.
- Processes, what the app uses, live: CPU, in graphs of the whole system and of the app over two minutes; the CPU and memory of each of the app's processes and of each claude it started, with its child processes; and the main process, its event loop delay, its memory, and the IPC messages between it and the page since Clear.
- Setup, how the app runs, now: what of that costs speed, such as the dev server, DevTools or rendering without the GPU, and the page: its DOM elements, chats, animations and memory.

A tab's name has an indicator after it while a figure it leads with is worth a look, an orange triangle, or likely slows the app, a red circle, as its section colours that figure: Responsiveness for its keys' 95th percentile or its time in long animation frames, Processes for the main process's event loop delay, and Setup for what costs speed or how many DOM elements the page has.

What the page measures counts from when it loaded, or from Clear, so you can clear, use the app, and come back to see what was slow then. Opening a session goes back to its chat.

- As the user asked, it's opened from the sidebar, and it measures what slows the UI: keys, frames, React renders, the main process and the app's setup. It shows no memory pressure or sessions.
- As the user asked, the app's CPU reads as Windows' Task Manager shows it for the app: as a share of the whole system, counting the app's own processes and each claude it started, with all of its child processes, the commands its tools run and what they start, apps included. What runs apart from a claude isn't counted: a process whose parent has ended, such as a server left running by a command that has ended, and one another program runs for it, such as a page in the browser or a Docker container. Nor are the app's own commands, such as ssh and docker for hosts. Node can't read another process's CPU or memory, so the claude processes are read with each system's own tool (see "Operating systems" in `app/ui/CLAUDE.md`).
