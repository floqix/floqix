# Writing for the people who use Floqix

How to write anything that someone who uses Floqix reads: what the app shows and tells a screen reader, the website, the documentation, the README and the rest of what's on GitHub, and the release notes. [SKILL.md](SKILL.md) has the words for each thing. This says how to put them together, and where each kind of text has rules of its own.

## Who reads it

A developer who already runs Claude Code, on a laptop that the work has outgrown, and knows ssh, Docker, Git and an issue tracker (see "Users" in `PRODUCT.md`). They judge Floqix by what it does when they try it, and stop trusting the rest of the text at the first claim it can't back. So don't explain what an agent or a terminal is, and don't sell.

## The voice

The README's: plain, specific and calm, saying what the app does in the words a developer would use (see "Brand Commitments" in `PRODUCT.md`).

- **Say what it does, not how good it is.** "Floqix runs Claude Code in a container or on an SSH host, and shows which sessions are waiting for you", not "a powerful, seamless way to supercharge your agents". No hype words, such as powerful, seamless, effortless, blazing, revolutionary or magic, and no exclamation marks. A fact that proves the point does more than the adjective.
- **Say only what's true today.** A feature that isn't built, or is in development, is said to be so. Floqix is in early development, and says so in the same words everywhere (see "Early development" in the repository's `CLAUDE.md`), without telling anyone to expect bugs. Never invent numbers, users, quotes or comparisons.
- **Keep a claim exactly as strong as the fact.** Where the fact has "often", "can", "optional" or "supported" in it, so does the sentence. "Always", "automatically" and "never" stay out unless they're so. Where it's true of every one, say "every", which promises something: "a diff for every changed file". "Each" is for what they have one apiece: "each subagent gets its own timeline". Where there's an exception, say neither: "In Manual mode, Claude asks before it edits a file", not "before every edit", as it doesn't ask again about what you've allowed for the session.
- **Say the limit that could cost the reader something,** such as work they can't get back, beside what it limits and as a full sentence. Of rolling back: "Changes made by commands Claude ran aren't undone.", not "Changes made by commands stay." It makes the rest easier to believe, too. One to a feature is plenty.
- **Plain sentences, exact terms.** Use the established term for each thing, from [SKILL.md](SKILL.md), and explain one that may be new beside it, once. Plain doesn't mean talking around the word a developer would use: "reverts" and "keystrokes", not "goes back to its old value" and "the letters you were typing". Join facts that belong together, rather than writing three short sentences that each end in a full stop, and keep apart those that don't: "It's open source and uses the Claude Code you've installed" is two thoughts in one sentence.
- **Talk to the reader.** "you" for them, "Claude" for who works in a session, "Floqix" or "the app" for the app. Never "we", "the user" or "users" in what they read, except where they're told about other people.
- **Contractions,** as people speak: doesn't, can't, it's, you'll.

### Grammar and punctuation

- **The Oxford comma** in every list of three or more that people read: "Windows, macOS, and Linux". The notes in this repository don't use it, and needn't.
- **No em dashes.** Nothing in this repository uses them. Use a comma, a colon, brackets or a new sentence.
- **No comma between two verbs that share a subject:** "Start a session and follow it from the sidebar". The comma before "and" is for a list of three or more, or a new subject.
- **One list to a sentence.** Two in one run into each other: "as many sessions as you like, locally, in containers, or on SSH hosts, with the sign-in and settings you have" reads as one list of five.
- **In a list of nouns, one article or none:** "the project's skills, plugins, and MCP servers", not "the skills, the plugins, and the MCP servers of the project".
- **Keep developers' compounds,** rather than unpacking them into clauses: "long-running commands", "a per-project limit", "in-place updates", "the diff", not "commands that run for a long time" or "what an edit changes in the file".
- **Keep the verb in the second half of a sentence:** "every changed file gets a diff, and each subagent gets a timeline", not "and each subagent a timeline".
- **"its own timeline",** not "a timeline of its own", and "own" at most once in a paragraph.
- **"so you can undo any step",** with its "can", not "so you undo any step".
- **Every "it" points at one thing.** Reread each, and name the thing where two could be meant.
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

Where these pull against each other, the earlier one wins:

1. **It says what Floqix is.** After the headline and the subheadline, someone who has never heard of it, as most visitors haven't, knows what kind of thing it is, what it does for them, and what sets it apart.
2. **Every line is clear on first reading, by itself.** People skim: they read a heading, or one body, and nothing around it.
3. **It's concrete:** what happens, to what, and by which mechanism. Every sentence tells the visitor something about the app, with no story for its own sake, and no benefit that any product could claim ("so your team can move faster", "The decisions stay yours.").
4. **It has some variety.** A page where every line has the same shape reads as filled in from a template, but vary a line only where the other way is as clear. The examples below each show one shape, not the shape.

- **Say what Floqix adds to Claude Code in a terminal,** which is what the reader has now. Claude shows its steps and asks before it edits a file there too, and `claude agents` lists the sessions that are waiting, so none of those is a reason to switch by itself. Running Claude Code in a container or on an SSH host that the app sets up is, and so is a diff that stays in view. The `product_features` skill says what Floqix adds, and how much each part of it counts: read it before you decide what goes on a page, and what comes first.
- Describe the app, never the sample project in its screenshots: no names, files or code from it in the copy, the alt text or the captions.
- Use the words people search with, which are mostly the established terms anyway, in sentences that read naturally.

### The hero

- **The headline says what the reader gets, in about six words they could repeat to a colleague.** It names what sets Floqix apart ("Claude Code, in Docker or over SSH"), or the problem it ends, where that's true as it stands: "Keep Claude Code working while your laptop sleeps" isn't, as it holds on a remote host alone, and someone who reads only the headline takes it to hold on the laptop. It names real things, such as Claude Code, Docker or SSH. The one in use is in "The message" in `PRODUCT.md`. A line that could head any product's page ("Get more done at once") says nothing, and nor does one that could head any app for Claude Code ("Run Claude Code sessions in parallel"), as that's what anyone expects of one (see "What can't lead" in the `product_features` skill). Nor say "side by side" of sessions that run at the same time: a newcomer reads it as a split view.
- **The subheadline names Floqix and says what it is and does,** in a sentence of about 25 words: "Floqix is an open-source desktop app that runs Claude Code on your local machine, in a container, or on an SSH host that keeps going while your laptop sleeps." A second, shorter, can say what the reader keeps or decides: "On your local machine, it uses your existing Claude Code install, sign-in, and settings." How it's built ("each session keeps one process alive") belongs in a feature, and no fact goes on the end for want of a better place ("The app is open source.").
- **What sets the app apart is named in the hero:** running on the local machine, in containers and on SSH hosts, and being open source. It's what a developer compares products on, and the first thing to go missing in a careful rewrite. Where it takes explaining, a feature says how it works. That it uses the Claude Code the reader has already installed, with their own sign-in and settings, comes first among the facts further down.
- **Say what a host is for,** as "containers and SSH hosts" alone gives nobody a reason to want one: "Sessions on an SSH host keep going while your laptop sleeps." Those in a container on a remote host do too, but those in a container on the laptop itself don't, so never say it of containers in general.
- **Anthropic doesn't make Floqix** (see "Brand Commitments" in `PRODUCT.md`), so say that it runs Claude Code, and never leave a reader to think that it's a version of it. Where that needs saying outright, as in the footer, say it in full, "not made or endorsed by Anthropic", as "independent" alone can leave them asking of whom.
- **By the download button, not in the pitch:** the price, the license's name, the systems it runs on, and that it's in early development (see "Early development" in the repository's `CLAUDE.md`).

### Feature sections

- **The headings alone say what the app does.** 1 to 6 words, in sentence case, usually with no full stop: an instruction ("Fork or roll back", "Watch every step"), a short noun phrase ("One process per session"), or the feature's name, where a newcomer would understand it ("Tasks"). Use whichever is clearest, in any mix. Don't turn a verb into a noun for variety: "Fork or roll back a session", not "Session forks and rollbacks". Not a scene ("Step away from the terminal"), a riddle ("Try it another way"), a kind of thing any product has ("Integrations"), or a name that means nothing yet ("Accept Edits").
- **The heading covers its whole body, and the body adds to it.** "Fork any reply" can't head a body about forking, rolling back and tasks, and a body that names the heading's subject again says something more of it. Write the body first, then the heading.
- **A body is short: one or two sentences, about 20 words in all,** not counting a limit that matters. You'll know far more about the feature than fits. Pick what it does for the reader, and how, and leave the rest to the documentation: "allow it once, allow it for the session, or deny it", and not where the menu is or what its buttons say.
- **A body makes sense without the heading.** It names its subject again, rather than starting from a pronoun: "Run sessions in parallel and follow them in the sidebar.", not "Run them in parallel." Most start with what the reader does or can do ("Fork any reply into a new session."), others with the app, by name ("Floqix restores the files Claude edited, from Claude Code's checkpoints."). One that says both, what you do and then what it does, is the easiest to follow: "Send a message while Claude works, and Floqix queues it." A phrase with no verb is only for a plain list of parts ("A diff for every changed file, and a timeline for each subagent.").
- **Name the real mechanism,** such as a Git worktree, MCP, a cron schedule or a checkpoint, rather than an adjective. Where the list is the point, such as the editors, agents or systems the app works with, name every one, by its official name.
- **One line on the page can be bolder than the rest, where it's true:** a flat claim (of a fork and the session it's from, "so the two never change each other's files"), or the problem it ends ("Stop checking every terminal for the one that's waiting.").
- **No tail on sentence after sentence.** A ", so…", ", with…" or ", while…" at the end gives the reason or the detail that matters. On most sentences, it's a habit.
- **Say each thing once,** unless leaving it out would make a line unclear. A feature explains what the hero names, and doesn't say it again.
- **Developers' shorthand, where they'd use it:** PR, repo, CLI, ⌘⇧C, "via MCP", "headless", "spin up", "under the hood". Spell out a term a reader may not know, once, and put a shortcut or an aside in brackets. Commands and file names go in code font.

### Buttons and links

- **A verb and what it acts on, short:** "Download for Windows", "Get Floqix", "View on GitHub", "See all releases". Leave the article out where the button still reads without it.
- **Floqix's second button is for developers:** the source, the docs or the releases, rather than a sign-up.
- A text link that leads on says where it goes, with an arrow: "See what's new in v1.9.0 →".

## In the documentation

Someone there wants one thing: what a part of the app does, what a setting means, or how to get something done. Many come to a page from a search, and have never seen the home page. The app is often open beside it. How a page is put together is in "Writing a page" in `app/doc/CLAUDE.md`. Its words:

- **A how-to guide's title is what they'd search for,** with Claude Code in it: "Run Claude Code on a remote server over SSH", not "SSH hosts". A feature's page has the feature's name in the app: "Tasks".
- **The first paragraph says what the page is for, in a sentence or two,** as it's also the page's description in search results: what the part does, or what they'll have once they're done.
- **A step says what to do, then what comes of it,** with each label in bold, just as the app shows it: "Click **Create and start**. Claude starts on it in a new session." Its heading is the instruction by itself, so that the headings alone are the steps.
- **Say what stops someone where they'd meet it:** what they need before the first step, each limit beside what it limits, and under the step that can fail, or right after the steps, what to do about it, by the heading the app shows for it. A guide that changes a machine ends with how to undo it.
- **"your local machine"** is where Floqix runs. "laptop" is only for what a laptop does, such as sleep or go offline, and for its folders and its connections.
- **Every sentence has to be true of the app as it is on `main`.** Check each against the code or the running app, not against another page.

## On GitHub

What people read there: the README, the guide, the issue form, pull requests and releases.

- **README.** It's what people read first, so it stays true to the app: when a change makes anything in it wrong or out of date, update it in the same change (see "README and documentation" in the repository's `CLAUDE.md`). It says what Floqix is in about 70 words, then shows what would make someone choose it, then how to install and run it. The `product_features` skill says which features come first, and which get a picture. It's laid out to be skimmed, so a heading says what the feature does, and its text is two short paragraphs at most.
- **The guide,** `docs/guide.md`, has what the documentation has no page for yet, for someone who already uses Floqix and looks one thing up: each feature with its limits, where the reader needs them, with steps for what they do, a table for what has several states, and a line for the rest (see "The guide" in `docs/CLAUDE.md`).
- **Pull request titles.** A version's notes list its pull requests by title, so a title is a line of the release notes. Write it for someone who uses the app, as "A line for each change" below says: "Add a session's CPU and memory to the side panel", not "Refactor resource sampler" or "Fix bug". Its label, `new`, `improved`, `fixed` or `under-the-hood`, says where it goes (see "Worktrees" in the repository's `CLAUDE.md`). An under-the-hood title can name the code, as it's folded away.
- **Pull request descriptions** say what changed and why, as a commit message does, with screenshots before and after when what the app shows changes.
- **Issue form.** `.github/ISSUE_TEMPLATE/problem.yml` asks for what someone needs to give, in their terms: what they did, what happened, what they expected, and steps to reproduce.
- **Alt text** for a screenshot says what it shows that matters to the reader, as the README's do: "The Hosts page lists the local machine, a container, and an SSH host. All three are healthy…", not "screenshot".

## Release notes

A version's notes are on its GitHub release and on the website, and both start with its summary (see "Versions" in the repository's `CLAUDE.md` and "Release notes" in `site/CLAUDE.md`).

- **The summary** goes in `site/releases/summaries.json`: one or two sentences that start "Floqix v1.9.0" and say what someone using the app gets, in the words they'd search with. Lead with what's most useful, name each feature as the app names it, and say only what the version's pull requests did.
- **Say what changes for the reader,** not what changed in the code: "lets a project limit how many Claude Code sessions run at once", not "adds a concurrency limiter".
- The release's title and notes say it's in early development, as the rest do.

### A line for each change

A version's notes give each pull request one line, its title, under New, Improved or Fixed: on GitHub, on the website and in the app's What's new. So a title is written as a line of a changelog, in the imperative and with no full stop. The website and the app show it as it is, so it has no Markdown, such as backticks.

- **It starts with the kind of change,** so that nobody takes it for something they have to do: "Fix the side panel staying over the chat if you close it while it's still opening", not "Keep the chat in place as you close the side panel mid-slide".
  - "Add" for something new with a name, such as a setting, command, page or button: "Add a limit on how many of a project's sessions run at once".
  - "Let you" for something the reader couldn't do before, and "Make" for a change in how something behaves: "Make sessions on an SSH host reconnect on their own after the connection drops".
  - "Improve", "Change" or "Remove" for the rest. Remove says what to use instead.
- **"Fix", then what went wrong as the reader saw it, then when, a clause for each:** "Fix the side panel jumping to the Artifacts tab while an edit waits for your approval". What led to it goes in the pull request's description. "Fix" takes the thing that went wrong, never "Fix being unable to…". Where it broke in a version that's out, say which: "(regression in v1.8.0)".
- **Labels and paths exact,** as the app shows them: "Settings > Updates".
- **A platform or area only some readers have** goes in the sentence: "on Windows", "in containers and on SSH hosts", rather than first with a colon, which reads as a commit's prefix.
- The reason after a colon, "so" or "since", where it isn't obvious.

A line you write by hand, anywhere else, follows the same rules as a sentence in the past tense, with its full stop: "Added…", "Fixed…", "You can now…", or what something does now, "Sessions on an SSH host now reconnect on their own after the connection drops." Settings, commands, flags, files and environment variables go in code font there, and two fixes are two lines, however alike. A fix can take a second sentence, for what led to it or what happens now: "Fixed Enter running a slash command you hadn't typed. The menu now matches the whole word." A new feature gets a sentence that says what it is, then one that says how to start: "Added Tasks, a page of the tasks you write down for Claude. Select New task on the Tasks page to write one."

## Before you finish

Read what you wrote as the person who'll meet it, in its place: the dialog, the page, the release.

1. Is every thing called by its term from [SKILL.md](SKILL.md), the same one as everywhere else?
2. Is every claim true of the app today? Is there a limit the reader should know before they rely on it?
3. Does each message say what to do next, where there's something to do?
4. Could any word go? Cut it. On a page, count: is each feature's body about 20 words, and the headline about six?
5. On a page, read the headline and the subheadline alone: do they say what Floqix is? The headings alone: do they say what it does? Each body alone: does it make sense?
6. Read the bodies one after another. Where most of them open or end the same way, change one or two.
7. Where the app shows it, look at it in the app, at its narrowest width, and with a screen reader's names too.

When you change this guide, give the number you want rather than a range, such as "about 20 words", as whoever writes from it aims for the top of a range.
