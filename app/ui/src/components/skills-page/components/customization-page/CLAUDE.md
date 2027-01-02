# CustomizationPage

The page that a skill, an MCP server or a plugin on the Skills page opens in the list's place (see `../../CLAUDE.md`): where it is, its name, what it's for and what you can do with it, over what it is: a skill's instructions, or the details of the other two. Where Claude doesn't get it in your projects, as when two skills' folders have the same name, it says why, after an orange triangle.

The way back over the page, which has the name of the tab it goes back to, or Escape, goes back to the list as you left it, searched and scrolled, with the focus on the row that opened the page.

- As the user picked from a design review, a click on a row opens a page of its own, rather than a panel beside the list, a fold in it, a popover or a dialog. The review is in the commit that added it, `03cf368f7`.
- The review was of how to show whether each project's copy was the same as yours, and the page had that on a second tab, Projects, with Resync, until 2 January 2027. The user then chose that Floqix copies nothing to a project's folder, and syncs the copies on a host by itself, so there's nothing left to sync by hand.
- MCP servers and plugins open the same page, as the review assumed they would, so that the three tabs of the Skills page work alike.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`). What the first tab holds has its crops with each kind's own page, in `../skill-page/` and the Skills page's folder.

- `narrowest.png`: the page in the narrowest window, on Projects.
- `projects-marked.png`: the page as it opens, on Instructions, with a red circle on Projects, as a copy couldn't be synced.
- `projects-open.png`: the page on Projects, with a project in each state.
