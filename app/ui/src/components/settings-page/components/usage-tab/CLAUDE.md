# UsageTab

Settings' Usage tab: how much of your Claude plan is used, as Claude last reported it in any session. A sentence on how the use is going opens it, as claude.ai's usage page opens, such as "On track. You should reach Friday's reset with room to spare.". Then each limit Claude reported, such as the 5-hour limit, the weekly limit and a model's own weekly limit, with how much of it is used, a bar with a tick for how much of its window has passed, and when it resets. Last comes when the figures were read, with a link to claude.ai's usage page, for usage credits and resets.

- As the user picked in a design review, of four ways to show the plan's usage, this tab is where it shows while there's room: the indicator under the text box and the banner over the chat come only near or at a limit, and both open this tab.
- Anthropic gives the limits only as percentages, never in tokens, so the tab shows percentages, as Claude Code's `/usage`, claude.ai and the Claude Code extension for VS Code do.
- Claude reports the plan's usage only as it answers, so the figures are as fresh as the latest answer in any session, and the app keeps them between runs. A limit that has reset since says so until the next answer.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `limit-reached.png`: the 5-hour limit reached, its bar full and red, with when it resets.
- `limits.png`: each limit claude reported, the weekly one nearing its limit, with the pace warning over them.
- `no-reading.png`: the tab before any answer has said how much of the plan is used.
