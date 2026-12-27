# UsageLimitBanner

The banner at the top of the centre panel once one of your plan's usage limits is reached: "You've hit your 5-hour limit. It resets at 3:45 PM, in 40m.", with Details, which opens Settings' Usage tab, and a ✕. It goes once the limit resets, and its ✕ hides it until a limit is reached again. A limit that usage credits pay past brings no banner, as work goes on: the indicator under the text box says so.

- It came with the way of showing the plan's usage that the user picked in a design review (see `src/components/settings-page/components/usage-tab/CLAUDE.md`), and looks like the update banner.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `limit-reached.png`: the banner saying the 5-hour limit is reached and when it resets, with Details.
