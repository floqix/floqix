# PerformanceMonitor

The Performance page, which the sidebar's Performance row opens in the panel, in the chat's place, to find what makes the app slow, such as lag as you type. It reads every two seconds while it's open, and shows, in this order:

- Typing: how long your keys took to show, what that time went on (waiting for the page, handling the key, drawing it), and what rendered or ran meanwhile.
- Slow frames: the page's frames over 50 ms, and the code that ran in them.
- React renders: how often each part of the app rendered, only under `npm run dev`, as React times renders only in its development build.
- Main process: its event loop delay, its memory, and the messages between it and the page.
- CPU: graphs of the computer and of the app over two minutes, then each process's CPU and memory.
- Page: its elements, chats, animations and memory.
- Setup: what of how the app runs costs speed, such as the dev server, DevTools or drawing in software.

What the page measures counts from when it loaded, or from Clear, so you can clear, use the app, and come back to see what was slow then. Opening a session goes back to its chat.

- As the user asked, it's opened from the sidebar, and it measures what slows the UI: keys, frames, React renders, the main process and the app's setup. It shows no memory pressure or sessions: claude's own processes aren't measured, as Node can't read another process's CPU or memory without tools that differ from one system to another.
