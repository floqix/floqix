# UsageLimitIndicator

A warning beside the context meter while Claude Code warns of one of your plan's usage limits: an amber pie while the limit is near, or usage credits pay past it, which turns into a red clock once the limit is reached. Pointing at it names the limit and says when it resets, and a click opens Settings' Usage tab.

- As the user picked in a design review, nothing shows how much of the plan is used while there's room: the indicator comes only when Claude Code warns, and the details are on Settings' Usage tab (see `src/components/settings-page/components/usage-tab/CLAUDE.md`).
- The pie reads apart from the amber triangle that marks max effort in the effort picker beside it, which the indicator used to repeat.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `approaching.png`: amber, as a usage limit nears.
- `reached.png`: a red clock, once the limit is reached.
- `tooltip.png`: pointed at: the limit, how much of it is used, and when it resets.
