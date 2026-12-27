# Writing for the people who use Floqix

How to write anything that someone who uses Floqix reads: what the app shows and tells a screen reader, the website, the README and the rest of what's on GitHub, and the release notes. [SKILL.md](SKILL.md) has the words for each thing. This says how to put them together, and where each kind of text has rules of its own.

## Who reads it

A developer who already runs Claude Code, often several sessions at once, and knows ssh, Docker, Git and an issue tracker (see "Users" in `PRODUCT.md`). They judge Floqix by what it does when they try it, and stop trusting the rest of the text at the first claim it can't back. So don't explain what an agent or a terminal is, and don't sell.

## The voice

The README's: plain, specific and calm, saying what the app does in the words a developer would use (see "Brand Commitments" in `PRODUCT.md`).

- **Say what it does, not how good it is.** "Floqix runs as many Claude Code sessions as you like, side by side", not "a powerful, seamless way to supercharge your agents". No hype words, such as powerful, seamless, effortless, blazing, revolutionary or magic, and no exclamation marks.
- **Say only what's true today.** A feature that isn't built, or is in development, is said to be so. Floqix is in early development, and says so in the same words everywhere (see "Early development" in the repository's `CLAUDE.md`), without telling anyone to expect bugs. Never invent numbers, users, quotes or comparisons.
- **Short, plain sentences, exact terms.** One idea to a sentence. Use the established term for each thing, from [SKILL.md](SKILL.md), and explain one that may be new beside it, once.
- **Talk to the reader.** "you" for them, "Claude" for who works in a session, "Floqix" or "the app" for the app. Never "we", "the user" or "users" in what they read, except where they're told about other people.
- **Contractions,** as people speak: doesn't, can't, it's, you'll.
- **No em dashes.** Nothing in this repository uses them. Use a comma, a colon, brackets or a new sentence.
- **Spelling** follows what the text around it already has. Keep the names that code and other products spell their own way, such as `color` in CSS.

## In the app

What it shows, its errors and notifications, and what it tells a screen reader. `ui_ux_design` covers designing a screen. This covers its words.

- **Sentence case** for every label, button, title, menu item, tab and column header: "New session", "Create and start", "Project settings", "Mark as unread". Capitals only for names: Floqix, Claude Code, Docker, Git, and the app's own pages and modes as it names them, such as the Tasks page or Manual mode.
- **A button says what it does,** as a verb and what it acts on: "Add a container", "Copy link", "Roll back". Not "OK", "Submit" or "Yes". A confirmation dialog asks the question in its title, "Roll back to this point?", and its buttons answer it.
- **An error says what happened, then what to do,** in the reader's terms: "Couldn't install Claude Code there: the host's disk is full. Make some room on it, then try again." Start with "Couldn't" and the action, give the reason after a colon, and the next step as its own sentence. Never show a stack trace, an error code alone, or "Something went wrong". Where the app doesn't know why, say what it does know, such as what the program printed.
- **Never blame the reader.** "That doesn't look like the full code. Copy all of it, including the # in the middle", not "You entered an invalid code".
- **An empty state says why it's empty and how to fill it,** in one or two sentences.
- **A tooltip adds something.** It doesn't repeat the label, and anything needed to go on is never only in a tooltip, as it needs a hover.
- **Accessible names** say what a control is or does, the same words as its visible label where it has one, and as specific: "Close dialog", not "Close" beside three other Closes. A decorative icon has none.
- **Show a command whole,** never cut off, in a code block the reader can copy (see `app/ui/src/CLAUDE.md`).
- **The same thing is said the same way everywhere,** in the label, its tooltip, its message, the README and the website. Check what's already there with `git grep` before you write a new string.

## On the website

`site/` has its own notes, which come first: read `site/CLAUDE.md` and the whole `seo` skill before any change there, however small.

- Every sentence tells the visitor something about the app. No filler, and no story for its own sake.
- Describe the app, never the sample project in its screenshots: no names, files or code from it in the copy, the alt text or the captions.
- Use the words people search with, which are mostly the established terms anyway, in sentences that read naturally.

## On GitHub

What people read there: the README, the issue form, pull requests and releases.

- **README.** It's what people read first, so it stays true to the app: when a change makes anything in it wrong or out of date, update it in the same change (see "README" in the repository's `CLAUDE.md`). It leads with what Floqix does, then how to install and run it.
- **Pull request titles.** The release notes list every pull request by its title, so a title is user-facing: write it for someone who uses the app, in the imperative, saying what they get. "Show a session's CPU and memory in the side panel", not "Refactor resource sampler" or "Fix bug". Its label, `new`, `improved`, `fixed` or `under-the-hood`, says where it goes (see "Worktrees" in the repository's `CLAUDE.md`). An under-the-hood title can name the code, as it's folded away.
- **Pull request descriptions** say what changed and why, as a commit message does, with screenshots before and after when what the app shows changes.
- **Issue form.** `.github/ISSUE_TEMPLATE/problem.yml` asks for what someone needs to give, in their terms: what they did, what happened, what they expected, and steps to reproduce.
- **Alt text** for a screenshot says what it shows that matters to the reader, as the README's do: "The Floqix window. The sidebar shows…", not "screenshot".

## Release notes

A version's notes are on its GitHub release and on the website, and both start with its summary (see "Versions" in the repository's `CLAUDE.md` and "Release notes" in `site/CLAUDE.md`).

- **The summary** goes in `site/releases/summaries.json`: one or two sentences that start "Floqix v1.9.0" and say what someone using the app gets, in the words they'd search with. Lead with what's most useful, name each feature as the app names it, and say only what the version's pull requests did.
- **Say what changes for the reader,** not what changed in the code: "lets a project limit how many Claude Code sessions run at once", not "adds a concurrency limiter".
- **Verbs that say what kind of change it is:** adds, lets you, shows, makes available, takes out of development, fixes. A fix says what used to go wrong: "Sessions on an SSH host no longer stop when the connection drops", not "Fix reconnect bug".
- The release's title and notes say it's in early development, as the rest do.

## Before you finish

Read what you wrote as the person who'll meet it, in its place: the dialog, the page, the release.

1. Is every thing called by its term from [SKILL.md](SKILL.md), the same one as everywhere else?
2. Is every claim true of the app today?
3. Does each message say what to do next, where there's something to do?
4. Could any word go? Cut it.
5. Where the app shows it, look at it in the app, at its narrowest width, and with a screen reader's names too.
