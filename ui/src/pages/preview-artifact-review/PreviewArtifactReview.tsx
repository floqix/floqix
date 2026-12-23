import type { Review } from '@/lib/interfaces/Review';
import { ChatTabDemo } from './components/chat-tab-demo/ChatTabDemo';
import { FullViewDemo } from './components/full-view-demo/FullViewDemo';
import { OwnWindowDemo } from './components/own-window-demo/OwnWindowDemo';
import { SidePanelDemo } from './components/side-panel-demo/SidePanelDemo';

// The design review of where a preview Claude made opens, once it's an artifact in the
// chat's side panel rather than a window Claude opens itself (see src/pages/CLAUDE.md).
// The pages the demos preview are mockups as a session might make them, in mockups/.
export const review: Review = {
  title: 'Where a preview Claude made opens',
  intro:
    "When you ask a session to show you a design, it opens a window of its own today: a design review starts a second copy of the app, and a mockup opens in the browser. With several sessions doing that at once, nothing says which window came from which session, and they appear while you're busy elsewhere. Instead, the session would open nothing: it would report a preview to its side panel through the app's report_artifact tool, as it reports a commit, and you'd open it from there when you're ready. The app would show the page in a sandboxed frame, so its scripts run but can reach nothing of the app's. Each option below has the same four sessions, three of which made a preview: a card in the side panel with a live picture of the page. They differ in where the preview opens when you click it.",
  research: [
    {
      name: 'Claude desktop app, Code tab',
      what: "Claude starts the dev server it previews, from a .claude/launch.json it writes, and shows the page in a Browser pane beside the chat; a card in the chat for each server opens it. Users report that with several sessions open, a preview opens in the wrong session, and servers keep running after their session closes.",
      url: 'https://code.claude.com/docs/en/desktop#configure-preview-servers',
    },
    {
      name: 'VS Code with GitHub Copilot',
      what: "The agent opens pages in the editor's built-in browser, as editor tabs, and each agent session sees only its own tabs, which keep their cookies and storage apart.",
      url: 'https://code.visualstudio.com/docs/agents/run/browser-tools',
    },
    {
      name: 'OpenAI Codex app',
      what: 'Each chat has a browser of its own, in tabs beside the chat or at full size, opened from a link in the chat. You annotate the page and ask the chat to act on your notes.',
      url: 'https://developers.openai.com/codex/app/browser',
    },
    {
      name: 'Cursor',
      what: "The agent's browser opens as a pane, inline or in a window of its own, and Design Mode sends what you select on the page to the agent.",
      url: 'https://cursor.com/docs/agent/tools/browser',
    },
    {
      name: 'Windsurf',
      what: 'Asking the agent for a preview opens the site in an editor tab beside the agent panel, or in your browser, and Send element puts what you pick into your message.',
      url: 'https://docs.windsurf.com/windsurf/previews',
    },
    {
      name: 'Conductor',
      what: 'Each workspace, a worktree with its chat, runs its app from a Run button, on ports of its own, and opens the page in a browser inside the app from its side panel.',
      url: 'https://www.conductor.build/docs/reference/scripts',
    },
    {
      name: 'Vibe Kanban',
      what: "Each workspace has a Preview panel with a browser in it, which runs the project's dev server script when you click Start dev server.",
      url: 'https://vibekanban.com/docs/workspaces/preview',
    },
    {
      name: 'Nimbalyst',
      what: 'Its mockup skill has the agent write a .mockup.html file, which opens as a live page in a tab of the app, for you to draw notes on and refine in the chat.',
      url: 'https://www.nimbalyst.com/skills/mockup/',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'In the side panel, in the list’s place',
      summary:
        "Open swaps the side panel's list for the preview, as a click on a commit opens its view there, and the panel widens to most of the chat for it, leaving the chat a column beside it. The back arrow, or Escape, goes back to the list, and the panel to its width. Each session's panel keeps its preview open, so it's there when you come back.",
      Demo: SidePanelDemo,
      pros: [
        "Opens where everything Claude made in the chat already is, the way a commit's view does, so there's nothing new to learn.",
        'The chat stays beside the preview, to read what Claude said about it or ask for a change while you look.',
        'Each preview belongs to its session by where it is: going to another session shows that one’s, and nothing opens outside the app.',
        'The smallest build: the panel and its views exist, so it needs the card, the view and the sandboxed frame.',
      ],
      cons: [
        "The panel's room is the chat's: a page made for a wide screen gets at most the panel's 900px, or the chat a narrow column.",
        'The panel shows one thing at a time: the list, a commit or a preview.',
        "An app that opens its own window, such as this app's design reviews, can't show in a panel, so it needs another way in.",
      ],
      basis: "Claude desktop's Browser pane beside the chat, the Codex app's browser beside the chat, Conductor's browser opened from its side panel",
    },
    {
      letter: 'B',
      name: 'In a tab beside the chat',
      summary:
        "Open adds a tab for the preview to a strip over the session's centre panel, beside Chat, and goes to it: the preview takes the whole panel, side panel and all. Chat goes back to the conversation with the tab kept, and the tab's ✕ closes it. The strip is the one the app's planned layout has for each session's chat, terminals and files.",
      Demo: ChatTabDemo,
      pros: [
        'The whole centre panel for the page: the most room inside the app short of covering the sidebar.',
        'Starts the tab strip for each session that the planned layout already calls for, which terminals and files would use too.',
        'A preview stays open in its tab, a click away, while you go back to the chat.',
      ],
      cons: [
        "The chat and the preview never show at once: you switch tabs to read Claude's notes or ask for a change.",
        "The biggest build: there's no tab strip yet, and it changes what a session's page is.",
        'One more click back to the chat than A or C.',
      ],
      basis: "VS Code's browser tabs, kept apart for each agent session; Windsurf's and Nimbalyst's previews in an editor tab",
    },
    {
      letter: 'C',
      name: 'Over the whole window',
      summary:
        'Open shows the preview over the whole window, sidebar and all, under a bar that names the session it came from and the preview, until its ✕ or Escape takes you back to the chat as you left it.',
      Demo: FullViewDemo,
      pros: [
        'The most room without leaving the app, and nothing in the layout moves.',
        'Quick in and out: Escape, and you’re back where you were, as a photo opens over a page.',
        'The bar names the session, so a glance says whose preview it is.',
      ],
      cons: [
        "It covers the chat: you can't read what Claude said, or type to it, while you look.",
        "One at a time, and it's closed again before you can work: it's a look, not a place to keep it open.",
        'Like A, it has no room for an app that opens its own window.',
      ],
      basis: "The Codex app's browser at full size",
    },
    {
      letter: 'D',
      name: 'In a window of its own, named for its session',
      summary:
        'Open opens the preview in a window of its own, one for each preview, whose title and strip name the session that made it. Opening it again brings that window to the front rather than opening another, and its card says the window is open. Go to the chat takes the app to the session the window came from. Windows from several sessions can be open at once.',
      Demo: OwnWindowDemo,
      pros: [
        'Any size, on any screen: a page can be seen at the size it will be used, beside the chat on a second screen.',
        "The only option that also fits an app that opens its own window, such as this app's design reviews: the app would start it on your click, name its window for the session, and stop it when you close it.",
        'Nothing opens until you ask, and every window says where it came from.',
      ],
      cons: [
        'Windows again, if fewer and named: with several open, you still sort them by their titles.',
        'Talking about the preview means switching between its window and the chat.',
        "The most for the app to look after: where windows open, which are open, and closing them when their session goes.",
      ],
      basis: "Cursor's browser in a window of its own, Windsurf's preview in your browser, and how sessions show a design today",
    },
  ],
  recommendation:
    "A, with D a click away: Open shows the preview in the side panel, and a button in its header moves it to a window of its own, named for its session, for a wide page or a second screen, and for an app that can only open its own window. A builds on what's there and keeps the chat beside the preview, and the window covers what a panel can't.",
};
