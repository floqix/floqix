---
name: ui_ux_design
description: Design a user experience or a piece of interface before building it. First research how it's best done, in published guidelines, studies and what people already know, within their licenses; then present several working options side by side, with a recommendation, for the user to review; and build nothing in the app until they pick. Use it when the user types /ui_ux_design, asks for a UI or UX design, a design review, a mockup, options or alternatives, or asks how something should look, behave or be explained to the user, such as a new page, dialog, setting, or a disabled, empty or error state. Not for a small visual fix, or a change the user has already described exactly.
argument-hint: "[what to design]"
---

# UI and UX design

As the user asked, a design goes in this order: research, then options, then the user's pick. The result is a design review they can try, not code merged into the app.

## 1. Say what the question is

Read before you search, so the options fit this app:

- The component as it is now, its `CLAUDE.md`, and those of the folders above it. They hold what the user has already picked and ruled out. Earlier reviews are in git: `git log --oneline -i --grep='design review'`.
- What the feature really does in the code. An interface must not promise what the app can't do, such as an action that wouldn't solve the problem it's offered for.

Then write down, for yourself:

- **The question**, in one sentence, from the point of view of the person using the app: what they're trying to do, and what they need to understand.
- **Every state it can be in**: first use, empty, disabled, in progress, failed, already set, and what's saved from before the change. The hard part of a design is usually in one of these.
- **What's fixed**: what the user asked for, and the choices they've already made.

Ask the user only when two readings of the request would lead to different designs. Otherwise take the likelier one and say so in the review.

## 2. Research

Look at each of these kinds, as each answers something different:

1. **This app**: how it handles the same pattern elsewhere. Matching that is often the best option.
2. **Guidelines and studies**: Nielsen Norman Group, WCAG and the ARIA Authoring Practices, the operating systems' own guidelines, GOV.UK, and published design systems.
3. **What people already know**: how the pattern usually works for someone who uses developer tools every day, so that they needn't learn it again here, and where it tends to fail them.

- Search several ways: by the pattern's name, by the problem it solves, and for complaints about it, which show where it fails.
- Open the source itself, whether a guideline, a study or documentation, and check that it says what you're about to claim. A search result's summary isn't a source. Leave out what you couldn't confirm, or say that you couldn't.
- Keep the link to each source, and note what it recommends, why, and whether its reason holds here.
- Look for disagreement. Where good sources conflict, that's often what the options should be about.
- Stop once new sources repeat what you have.

### Licenses

You may learn from how any product works, and describe it in your own words with a link. What you may not do is take its material:

- Don't copy code, styles, icons, illustrations, images or passages of text from another product or project into a review or the app, open source or not. Draw the options with this app's own components, icons and words.
- If an option would really gain from another project's code or assets, follow the `licensing` skill before copying anything. It says which licenses fit and when to stop and ask. Say in the review what would be taken, and under which license.
- Quote a source briefly at most. Name one only where you cite it, never in the interface or as if it endorsed the design.
- Don't imitate another product's branding or a look that's distinctly its own.

## 3. Work out the options

- Three or four, usually. Each must be one you'd be content to build, and they should differ in approach, not just in colour or wording. Don't pad the list with one made to lose.
- Include the user's own idea, if they had one, drawn as well as the others, and the smallest change that would do.
- Work out every state from step 1 for each option.
- Write the real words, following the `user_facing_language` skill and its `writing.md`. Say what's going on and what the person can do about it, in their terms.
- Make each usable with a keyboard and a screen reader. What's needed to go on can't depend on hovering or on colour alone.
- Give honest reasons against each, including the one you recommend.

## 4. Present them

For the app, build a design review, as "Design reviews" in `app/ui/src/pages/CLAUDE.md` says: where its files go, how demos are made, and how to build it into one page. Work in a worktree, and follow the `coding-style` skill. For anything else, such as the website, make one HTML file with the same parts.

The review has:

1. The question, and anything you assumed.
2. What the research found, each finding with its link, and what it means for this design.
3. The options, side by side, each with a demo that works, what it's good at and what it costs. Demos of the same thing start from the same state, so that only the design differs, and let the user reach the states that matter.
4. Your recommendation, and why.

Before you show it, open the built page and use it as they will: try each demo with the mouse and the keyboard, at the widths `app/ui/src/pages/CLAUDE.md` gives, look at screenshots, and open every link. Then report it with `report_artifact`.

## 5. Wait for the pick

- Tell the user the options in a line each, by letter, with your recommendation, and ask which they want. Ask separately about anything the pick doesn't settle.
- Then stop. Don't build an option in the app or merge the review, even if one seems obvious.
- If they want changes, change the review and report it again.
- Once they pick, build it in the app, checking every state again. Record what they picked and what they turned down in the component's `CLAUDE.md`, each by what it does, and take the review's code out, as `app/ui/src/pages/CLAUDE.md` says. Its pull request shows a screenshot of every option, the pick marked, as "Screenshots of what changes on screen" in `app/ui/CLAUDE.md` says.
