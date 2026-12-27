---
name: task
description: Create, edit or delete tasks on your Tasks page.
argument-hint: <what to do>
disable-model-invocation: true
---

# Tasks

The user typed `/task` to have you do something with the tasks on their Tasks page in Floqix, the app you run in. What they want is at the end. Do it with the tools of Floqix's own MCP server, `floqix`: `create_task`, `update_task`, `set_task_status`, `delete_tasks`, `list_tasks` and `get_task`.

- When they only describe some work, such as "fix the flaky login test", create a task for it. The work itself is for the session that picks the task up, so don't start on it here.
- When more than one task could be the one they mean, ask which.
- When there's nothing at the end, ask what they'd like to do, and suggest what fits this conversation, such as a task for work it came across.

Once it's done, say so in a line, with each task's ID and name.

What they typed after `/task`: $ARGUMENTS
