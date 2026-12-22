import type { Review } from '@/lib/interfaces/Review';
import { TicketChatDemo } from './components/ticket-chat-demo/TicketChatDemo';
import { TicketGroupDemo } from './components/ticket-group-demo/TicketGroupDemo';
import { TicketPageDemo } from './components/TicketPageDemo';

// Tasks, tickets you write for Claude, in a section of the sidebar under Projects: how a
// task and the sessions Claude works on it in fit together.
export const review: Review = {
  title: 'Tasks: tickets for Claude, under Projects',
  intro:
    "A task is a ticket you write for Claude, as you'd write a Jira issue for a teammate: a title and what to do. It's to do until Claude starts on it, in progress while Claude works, in review once Claude has answered, and done when you say so; its status shows all four, and you can set it by hand. Tasks get a section of their own in the sidebar, under Projects, whose + opens a New task popup, and each is for a project, whose folder Claude works in. The options share all of that, and differ in how a task and the sessions Claude works on it in fit together: in A they're apart, linked from the task's ticket; in B the task holds its sessions, as a project does; and in C the task is its session. Nothing here runs Claude: Start makes a session that works for four seconds and then answers, the same answer each time, and Start over puts a demo back as it began. In the app, New task would also ask which project the task is for; here, every task is for pantry.",
  research: [
    {
      name: 'Jira',
      what: "A work item has an Agent sessions section, where Start work hands it to Jira's coding agent, as does assigning the work item to the agent. You give it a prompt and pick the repositories, and each session opens in a chat beside the work item, where Create pull request turns its changes into one. The work item lists its sessions, one for each repository.",
      url: 'https://support.atlassian.com/rovo/docs/generate-code-from-a-work-item-in-jira/',
    },
    {
      name: 'Linear',
      what: "You delegate an issue to an agent from its assignee field, so a person stays its assignee, or mention the agent in a comment. The issue's activity records it, and your issues and views can be filtered by the agent.",
      url: 'https://linear.app/docs/agents-in-linear',
    },
    {
      name: 'GitHub',
      what: "You assign an issue to Copilot, as to a teammate, with an optional prompt and the branch to start from. It works in a pull request of its own, and asks for your review once it's done; you follow it in the session's logs.",
      url: 'https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github',
    },
    {
      name: 'Vibe Kanban',
      what: 'Issues are planned on a kanban board, and the work on them happens in workspaces, each giving a coding agent, such as Claude Code, a branch, a terminal and a dev server of its own, with its diff to review. It is being wound down.',
      url: 'https://github.com/BloopAI/vibe-kanban',
    },
    {
      name: 'Cline Kanban',
      what: "Each card on the board is a task, written as a description. Its play button starts an agent on it in a worktree of its own; the card shows the agent's latest message or tool call, and a click on it opens the agent's terminal and a diff of its changes.",
      url: 'https://docs.cline.bot/kanban/core-workflow',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A ticket of its own, linking its sessions',
      summary:
        "A task's row opens its ticket in the chat's place, as Skills and Settings open their pages: its status, its title and what to do. Start there starts Claude on it in a new session under the task's project, begun with the ticket, and the ticket lists that session. The task's row follows it, from in progress to in review.",
      Demo: TicketPageDemo,
      pros: [
        'The ticket is a page of its own, as a Jira work item or a GitHub issue is, with room for more later, such as a priority or what Claude made.',
        'Sessions stay under their project, as now, so a project still shows all the work in its folder.',
        "Built from what the app has: rows drawn as a session's, and a page in the chat's place.",
      ],
      cons: [
        'The same work shows twice in the sidebar: the task, and its session under the project.',
        "From a task to Claude's chat takes two clicks, through its ticket.",
      ],
      basis: "Jira's agent sessions on a work item, GitHub's issues assigned to Copilot, and Linear's issues delegated to an agent",
    },
    {
      letter: 'B',
      name: 'A task holding its sessions, as a project does',
      summary:
        "Each task's row is drawn as a project's, with the sessions Claude works on it in under it. A click on the row opens its ticket in the chat's place; Start there, or the + on its row, starts Claude on it in a session under it, Session 1, then Session 2, each begun with the ticket.",
      Demo: TicketGroupDemo,
      pros: [
        'Reads as Projects does: a row with a chevron and a +, and its sessions under it.',
        'Several tries at a task sit side by side under it, each with its own mark, and the + starts another at any time.',
        'Each session shows once in the sidebar, under its task.',
      ],
      cons: [
        "A project's sessions are split: those on a task are under the task, not the project.",
        'One more level in the sidebar, which fills it faster than A or C.',
      ],
      basis: "Jira, which lists a work item's agent sessions on it, and Vibe Kanban, whose issues get workspaces for their agents",
    },
    {
      letter: 'C',
      name: 'A task as a session that starts from a ticket',
      summary:
        "A task's row opens its chat, which begins with its ticket, on a card where your first message would be. Start there sends it, and Claude works and answers under it, as in any chat. The row is the session's, with the task's mark, and the ticket stays at the top of the chat, where you mark it done.",
      Demo: TicketChatDemo,
      pros: [
        "One row for each piece of work, and one click from a task to Claude's work on it, with the ticket above it.",
        'The fewest new parts: the chat, the status marks and the unread counts work as they do now.',
        'A board of tasks by status would be the board of sessions by status the app already plans.',
      ],
      cons: [
        'One session for each task: trying again means a fork, a roll back or a new task.',
        'The ticket is only at the top of its chat, so a long conversation scrolls it out of view.',
      ],
      basis: 'Cline Kanban, whose cards each run one agent and open its work',
    },
  ],
  recommendation:
    "C. A task is then a session that starts from a ticket, so it takes the fewest new parts: the chat, the status marks and the unread counts work as they do now, a task's row is one click from Claude's work on it, as a card on Cline's board is, and the board of sessions by status the app plans would show tasks too. A suits a ticket that gathers several sessions over time, as a Jira work item does, but shows each piece of work twice in the sidebar; B handles several tries at one task best, at the cost of a deeper sidebar and a project's sessions split in two.",
  wide: true,
};
