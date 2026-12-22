# PerformanceMonitor

The Performance page, which the sidebar's Performance row opens in the panel, in the chat's place, to find what makes the app slow, such as lag as you type. It reads every two seconds while it's open. From a design review, the user picked its sections sorted under three tabs across its top, as a task manager has them, each over one stretch of time. It opens on the first:

- Responsiveness, what you felt since the page loaded or Clear:
  - Typing: how long your keys took to show, what that time went on (waiting for the page, handling the key, drawing it), and what rendered or ran meanwhile.
  - Slow frames: the page's frames over 50 ms, and the code that ran in them.
  - React renders: how often each part of the app rendered, only under `npm run dev`, as React times renders only in its development build.
- Processes, what the app uses, live: CPU, in graphs of the computer and of the app over two minutes; each process's CPU and memory; and the main process, its event loop delay, its memory, and the messages between it and the page since Clear.
- Setup, how the app runs, now: what of that costs speed, such as the dev server, DevTools or drawing in software, and the page: its elements, chats, animations and memory.

A tab's name has a mark after it while a figure it leads with is worth a look, an orange triangle, or likely slows the app, a red circle, as its section colours that figure: Responsiveness for its slowest 1 in 20 keys or its time in slow frames, Processes for the main process's delay, and Setup for what costs speed or how many elements the page has.

What the page measures counts from when it loaded, or from Clear, so you can clear, use the app, and come back to see what was slow then. Opening a session goes back to its chat.

- As the user asked, it's opened from the sidebar, and it measures what slows the UI: keys, frames, React renders, the main process and the app's setup. It shows no memory pressure or sessions: claude's own processes aren't measured, as Node can't read another process's CPU or memory without tools that differ from one system to another.
