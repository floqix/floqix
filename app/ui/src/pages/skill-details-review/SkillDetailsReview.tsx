import type { Review } from '@/lib/interfaces/Review';
import { ExpandablePanelDemo } from './components/ExpandablePanelDemo';
import { FoldedSectionsDemo } from './components/FoldedSectionsDemo';
import { FolderViewDemo } from './components/FolderViewDemo';
import { FullPageDemo } from './components/FullPageDemo';
import { ListRailDemo } from './components/ListRailDemo';
import { PeekThenReadDemo } from './components/PeekThenReadDemo';
import { ReaderDialogDemo } from './components/ReaderDialogDemo';
import { RenderedPanelDemo } from './components/RenderedPanelDemo';
import { SummaryFirstDemo } from './components/SummaryFirstDemo';
import { TabbedPanelDemo } from './components/TabbedPanelDemo';

// How the Skills page shows a skill's details, its SKILL.md above all, which the side
// panel now shows as written, in monospace.
export const review: Review = {
  title: 'Reading a skill’s details',
  intro:
    'When you click a skill on the Skills page, you want to know what it does and, often, to read its instructions. The side panel now shows SKILL.md as written, in 12px monospace in a box, about 45 characters to a line at its default 400px width, with its frontmatter and Markdown signs left in. That’s hard to read. Here are ten ways to fix it, as you asked for ten. They go from the smallest change (A) to giving the skill a page of its own (C, H, J), and B is your idea: the description in the panel, and the rest on a page. Every demo starts from the same list with ui_ux_design open, using this repository’s real ui_ux_design and terminology skills, and draws the instructions with the chat’s own Markdown, as Claude’s replies are drawn. Try each at 500px and at 900px: below 780px, a side panel covers the list, as it does in the app now. What I assumed: the app would read a few more fields from the frontmatter than it does now, such as argument-hint, to show them as facts. A supporting file’s contents aren’t read today, so only H would need that, and it says so. "Where Claude uses it" is left out of every option, as another change is taking it out of the panel.',
  research: [
    {
      name: 'VS Code',
      what: 'An extension opens as a full editor tab, not in the sidebar, with its README drawn as the Details tab, and Features and Changelog as tabs of their own, shown only when there’s something in them. Its first design put the details under the list. People asked for the README in the editor instead, and others worried it would take up an editor. The editor tab won.',
      url: 'https://github.com/microsoft/vscode/issues/637',
    },
    {
      name: 'GitHub',
      what: 'Draws a Markdown file by default, with a toggle to see its source, shows YAML frontmatter as a table rather than as text, and adds an outline of the headings once a file has two or more.',
      url: 'https://docs.github.com/en/repositories/working-with-files/using-files/working-with-non-code-files',
    },
    {
      name: 'Hugging Face model cards',
      what: 'The README is the page, drawn. Its YAML metadata never shows as written: it becomes tags at the top, such as the license and task, and boxes at the side. Structured fields are for scanning; prose is for reading.',
      url: 'https://huggingface.co/docs/hub/model-cards',
    },
    {
      name: 'Raycast Store',
      what: 'An extension has a page: name, a one-line description and Install at the top, then tabs for the overview, its commands, and its versions. The facts sit apart from the prose.',
      url: 'https://www.raycast.com/raycast/github',
    },
    {
      name: 'Notion',
      what: 'Opens a database item in one of three ways, set per view: a side peek that leaves the list usable, a centre peek over it, or a full page. A list opens in a side peek by default, and a peek can be expanded to the full page.',
      url: 'https://www.notion.com/help/views-filters-and-sorts',
    },
    {
      name: 'JetBrains IDEs',
      what: 'Settings lists plugins with their details in a pane at the right, inside the dialog, with a tab for extra information such as dependencies.',
      url: 'https://www.jetbrains.com/help/idea/managing-plugins.html',
    },
    {
      name: 'Claude',
      what: 'Lists skills with a short description and a switch each, and a click shows a skill’s details. Its help doesn’t say how the instructions are shown, and I couldn’t check.',
      url: 'https://support.claude.com/en/articles/12512180-using-skills-in-claude',
    },
    {
      name: 'Android’s list-detail layout (Material)',
      what: 'List and details side by side only where the window is wide. Narrower, the details replace the list, and Back returns to it.',
      url: 'https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts',
    },
    {
      name: 'Windows list/details',
      what: 'The same: side by side from about 640px wide, and below that a drill-down, as though list and details were two pages. Recommended for many items with fairly short details, such as mail.',
      url: 'https://learn.microsoft.com/windows/apps/design/controls/list-details',
    },
    {
      name: 'WCAG 1.4.8 and Baymard',
      what: 'Lines no longer than 80 characters (WCAG), and 50 to 75 as the comfortable range (Baymard): too narrow and readers skip words, too wide and they lose their place. A 400px panel fits about 50 characters of 14px text, but fewer of monospace.',
      url: 'https://baymard.com/blog/line-length-readability',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Render it in the panel',
      summary: 'The smallest change. The panel stays as it is, but the instructions are drawn from their Markdown, as Claude’s replies are, and the frontmatter and folder become a Details list at the end.',
      Demo: RenderedPanelDemo,
      pros: ['Least to learn or build: one section changes.', 'Readable straight away, in the type you already read replies in.', 'Every product checked draws Markdown by default.'],
      cons: ['Still about 50 characters a line at 400px, so a long skill is a long scroll.', 'No overview of a long skill’s sections.', 'Hides the SKILL.md as written, which an author may want to check.'],
      basis: 'GitHub, npm',
    },
    {
      letter: 'B',
      name: 'Peek in the panel, read on a page',
      summary: 'Your idea. The panel says what the skill is: its description, larger, the sections its instructions have, and its facts. Read SKILL.md, or a section, opens the instructions on a page in the list’s place, 70 characters wide, with the outline beside them when there’s room.',
      Demo: PeekThenReadDemo,
      pros: [
        'Clicking down the list stays quick: the panel is short, and you see at a glance what each skill does.',
        'The page gives the instructions the line length reading guidelines ask for.',
        'Going back returns the list exactly as you left it.',
      ],
      cons: ['Two places for one skill, and one more click to read its instructions.', 'The page takes the list away while you read.'],
      basis: 'Notion’s peek and full page, VS Code’s editor tab',
    },
    {
      letter: 'C',
      name: 'A page of its own',
      summary: 'No side panel. A click on a skill opens it as a page in the list’s place: its description as the lead, actions, the instructions drawn in a reading column, and the outline and facts at the right where there’s room. Back or Escape returns to the list.',
      Demo: FullPageDemo,
      pros: ['The most room to read, at any window width.', 'One place for everything, as an extension has in VS Code or the Raycast Store.', 'Works the same at 500px and 900px, as the narrow side panel already covers the list.'],
      cons: ['You can’t glance down the list: each skill is a click in and a click back.', 'Breaks with the MCP servers and Plugins tabs, which keep their panels, unless they change too.'],
      basis: 'VS Code, Raycast Store, Hugging Face',
    },
    {
      letter: 'D',
      name: 'Tabs in the panel',
      summary: 'The panel in three tabs: Overview, with the description and facts; Instructions, drawn, with Preview and Source to see SKILL.md as written; and Files.',
      Demo: TabbedPanelDemo,
      pros: ['Opens on what the skill does and its facts, with no instructions to scroll past.', 'Keeps the SKILL.md as written a click away, for authors.', 'Tabs are already the Skills page’s way of splitting what it shows.'],
      cons: ['Tabs inside tabs, on a page that already has them.', 'The instructions are still about 50 characters a line.', 'Files would be a whole tab for one to three names.'],
      basis: 'VS Code’s extension tabs, GitHub’s Preview and Code',
    },
    {
      letter: 'E',
      name: 'A panel that expands',
      summary: 'Option A’s panel, with an Expand button that turns it into the whole page with its outline. Collapse or Escape puts the panel back.',
      Demo: ExpandablePanelDemo,
      pros: ['Everything stays in the panel for those who are happy there.', 'Room to read is one click away, for a long skill.'],
      cons: ['An icon button is easy to miss, and two ways to read the same thing may feel like a choice to make every time.', 'The panel is still a long scroll before you expand it.'],
      basis: 'Notion’s expand from a peek',
    },
    {
      letter: 'F',
      name: 'Folded sections',
      summary: 'The panel shows the description, and then the instructions as their outline: a fold for each section, closed at first, that opens to show it. Open all opens every one.',
      Demo: FoldedSectionsDemo,
      pros: ['A skill’s whole shape fits on one screen.', 'You open only the section you came for.'],
      cons: ['Hides most of the text, and a skill without headings is one big fold.', 'Searching the panel with Ctrl+F misses what’s folded.', 'Many clicks to read it all.'],
      basis: 'GitHub’s outline, accordions in settings',
    },
    {
      letter: 'G',
      name: 'Read in a dialog',
      summary: 'The panel says what the skill is. Read SKILL.md opens its instructions in a large dialog over the page, with the outline at the left where there’s room.',
      Demo: ReaderDialogDemo,
      pros: ['Room to read, and the list and panel are exactly where you left them once it closes.', 'Clear that it’s a step out and back.'],
      cons: ['A dialog for reading, with nothing to decide, is heavier than the job.', 'You can’t keep it open beside anything, or click to the next skill from it.'],
      basis: 'Notion’s centre peek, plugin browsers',
    },
    {
      letter: 'H',
      name: 'The skill as a folder',
      summary: 'A skill opens as a page, with its files down the left, as an editor’s explorer lists them, and the one picked beside them. SKILL.md shows its frontmatter as a table over the drawn instructions.',
      Demo: FolderViewDemo,
      pros: ['Shows what a skill is: a folder, with SKILL.md and the files it points to.', 'Supporting files become readable, not just names.', 'Frontmatter as a table, as GitHub shows it.'],
      cons: ['The most to build: the app would have to read and draw every file.', 'Most skills are one file, so the column is mostly empty.', 'Feels like an editor, which Floqix isn’t meant to be here.'],
      basis: 'VS Code’s explorer, GitHub’s frontmatter table',
    },
    {
      letter: 'I',
      name: 'Summary first',
      summary: 'The panel leads with the description in the reading size, then tags for what the frontmatter and the folder say (what it takes, its length, its files), then the start of the instructions, fading out, with Show all to read the rest in place.',
      Demo: SummaryFirstDemo,
      pros: ['The panel opens short, with what you want first on top.', 'The instructions are still in the panel, one click away.', 'Facts as tags read at a glance, as on a model card.'],
      cons: ['Still about 50 characters a line once open.', 'A fade can look like the end of the text to some.'],
      basis: 'Hugging Face’s tags, “Show more” in READMEs',
    },
    {
      letter: 'J',
      name: 'The list gives way',
      summary: 'Picking a skill folds the list into a narrow column of names, and the skill takes the rest of the page, with its outline at the right where there’s room. Without room for the column, the skill takes the whole page, with a way back.',
      Demo: ListRailDemo,
      pros: ['Room to read and the list in reach, at once: one click to the next skill.', 'At 500px it becomes option C, as Android and Windows switch list-detail.'],
      cons: ['The list loses its descriptions while a skill is open, so you pick by name.', 'A new layout for the page, unlike the MCP servers and Plugins tabs.', 'The page moves a lot as you open and close skills.'],
      basis: 'Mail apps, Android and Windows list-detail',
    },
  ],
  recommendation:
    'B, your idea: keep the side panel, but make it a short summary, and give the instructions a page of their own. The panel then does what list-detail is good at, telling you quickly what each skill does as you click down the list, and the page does what the panel can’t, giving the instructions a 70-character column and an outline, as VS Code and Notion do. If you’d rather not leave the list at all, J keeps it beside the page, at the cost of the descriptions. A alone is the quick fix, and worth doing whichever you pick, as every option draws the Markdown.',
  wide: true,
};
