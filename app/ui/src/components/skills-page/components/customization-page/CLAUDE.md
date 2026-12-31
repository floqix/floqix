# CustomizationPage

The page that a skill, an MCP server or a plugin on the Skills page opens in the list's place (see `../../CLAUDE.md`): where it is, its name, what it's for and what you can do with it, over two tabs. The first says what it is: a skill's Instructions, or the Details of the other two. The other, Projects, says how the copy of it in each of your projects is, and resyncs it (see `components/projects-tab/CLAUDE.md`). While a copy needs you, the icon of the worst one is on Projects, so that you see it from the first tab too. What Floqix doesn't copy to your projects, such as a system skill or a claude.ai connector, has no tabs: its page says only what it is.

The way back over the page, which has the name of the tab it goes back to, or Escape, goes back to the list as you left it, searched and scrolled, with the focus on the row that opened the page.

- As the user picked from a design review, a click on a row opens a page, with a table of your projects. As they asked when they picked it, what the thing is comes first: it's the left tab, and the page always opens on it, where the review's had the projects first.
- They picked it over nine others: every project in the side panel that a click on a row opened then, which the review recommended; one sentence and one button there, with only the projects that need it; the versions of the skill down a line there, each with the projects that have it; the skill unfolding in the list; a popover from the status in its row; the skills that are out of sync at the top of the list, with one button for all of them; a page that shows what Resync would change, file by file; a page with a map of the projects, an arrow to each; and a dialog where you check the projects to resync. The review is in the commit that added it, `03cf368f7`.
- MCP servers and plugins open the same page, as the review assumed they would, so that the three tabs of the Skills page work alike.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`). What the first tab holds has its crops with each kind's own page, in `../skill-page/` and the Skills page's folder.

- `narrowest.png`: the page in the narrowest window, on Projects.
- `projects-marked.png`: the page as it opens, on Instructions, with a red circle on Projects, as a copy couldn't be synced.
- `projects-open.png`: the page on Projects, with a project in each state.
