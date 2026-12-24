# TasksPage

The Tasks page, which the sidebar's Tasks row opens in the chat's place (see `TasksRow` in `src/components/sidebar/CLAUDE.md`): every task you've written down for Claude, as you'd write a ticket for a teammate, in a table, a row to each, with its ID, such as T-12, its name, the project it's for, its status, its priority and the day it was made. A click on a task's name opens its page in this page's place, for its description (see `src/components/task-page/CLAUDE.md`). What you change is kept as you change it, with nothing to save. Claude doesn't work on tasks yet: a task is only written down, and its status set by hand.

- As the user asked, Tasks opens a page of every task in the chat's place, rather than listing them in the sidebar. From a design review of pages with a row to each task, the user picked this table, like Jira's list, "for now", over a list like Linear's that you go through with the keyboard, a backlog that ranks what Claude takes next, and a sheet you type tasks into. The review is in the commit that reworked it into rows, `8eba0e8a`. An earlier review, of dashboards, which the user turned down, is in `4bc29fe0`.
- A task's project, status and priority each change from a menu in its cell, as Jira edits a field in its cell. A task's project can be none, which leaves it for a session under Sessions. Deleting a project leaves its tasks in no project.
- A click on a column's heading sorts the rows by it, and a second the other way; Group by puts them under their status or their project. Both last while the page is open.
- Selecting rows, with the checkbox that shows as you point at one, brings up a bar over the page's foot that sets their status, priority or project at once, or deletes them, after asking. It's how a task is deleted.
- The table's last row, Create task, adds tasks by name, one after another, as Jira's list does. New task, at the top, makes a task and opens its page, with the cursor in its name.
- The search keeps the rows whose name or description has its words.
- In a narrow window, the table makes room for the names: ID and Created step aside, and then Status and Priority show their icons alone, as Linear's list does.
