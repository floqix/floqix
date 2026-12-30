# Wording the lines that matter

The headline, the line under it and the one-line description carry nearly the whole message. This is about what those lines hold. If the project has a guide to how it writes, that one decides the voice, the grammar and the terms.

Decide what to say first (steps 3 to 6 in [SKILL.md](SKILL.md)). Which point you make, and its proof, count far more than how it's phrased. No wording rescues a line that says the wrong thing, and polishing it hides that.

The examples are for made-up products, and here for their shape. Write your own lines, from your own facts.

## The headline and the line under it

They're one message in two parts. Between them they say what it is, what you do with it and how it differs. Four ways to split that work:

| The headline says | The line under it says | Example |
| --- | --- | --- |
| **What it is, and the difference** | The proof, or what you do with it | "A log viewer that opens 10 GB files in two seconds" / "It reads only the part you're looking at. Search a whole folder of logs, and follow them as they grow." |
| **What it is, in the difference's own word** | What that means in practice | "The offline wiki" / "Every page is a text file in a folder of yours. Edit on the plane, and your changes are merged once you're back." |
| **What you do with it, and how that's different** | What it is | "Back up your laptop to a friend's" / "A free backup program for Windows and macOS. Your files are encrypted before they leave, so your friend can't read them." |
| **What you get, in a line to remember** | What it is, in its first words, then all the rest | "Your bike, found" / "A tracker the size of a coin that hides in the handlebar, runs for two years, and shows up on your phone's map." |

The first is the safe one, and the easiest to get right. The last is the hardest: it works only when the line under it does all the explaining. When that line does, ask whether it isn't the better headline.

**The lead gets the headline, or a sentence to itself.** As one phrase among others it's lost. A draft for a file recovery program had a good lead, that files come back with their names and folders, and put it like this: "It shows your files with their names and folders, deleted ones too, and copies what you tick to another disk." In five cold reads, three notes dropped it and two kept only loose words. As a sentence, "Files come back with their own names, in the folders they were in", or as the headline, it came through whole in all six.

**What the good ones share:** a noun the reader knows already, one difference, a fact that can be checked, and nothing else. **What the weak ones share** is that you can't tell what the thing is:

| The headline gives | As when | What's missing |
| --- | --- | --- |
| A grand name of its own for the kind of thing | A chat app calls itself an ecosystem | The name that people know. Even if the line under it has that, the largest words are spent |
| A mood | A calendar promises calm | What it is, and what you'd do with it |
| The result alone | A running app says that you'll get stronger | That it's about running |
| A question | A budgeting app asks where the month went | That it's an app, and what it does about it |

## The words

- **Plain, as you'd say them aloud.** For the same meaning, the plainer line is clicked more and liked more. People who write for a living don't share that taste, and nor will you.
- **Concrete:** the thing, and what happens to it. "Open and search log files too big for your editor", not "Unlock the power of your logs". That's what's understood, remembered and believed.
- **The reader's own terms, and none of the project's.** Keep a word they'd type into a search box, such as regex or SSH. Explaining a coinage beside it doesn't repair it.
- **Say what it does, and don't deny a fault.** "Not hard to install" leaves "hard" behind. Write "Installs with one command". "Without" is for a cost they already know from what they use now: "without an account".
- **Make a statement.** An order needs the thing that's done: "Deploy from Git", not "Ship faster". A question can open a post or an email. At the top of a page, "no" ends the visit.
- **Exact numbers** read as facts, so only ones that were measured, with how a click away.
- **Every detail comes from the product.** People believe an invented one as readily as a real one, until they try it.

## A famous product's page is the wrong one to learn from

Everyone knows what a famous product is, so its page can say anything: a mood, a promise, two words. Yours can't. It has to say plainly what the thing is by the second line, and then give one difference that a reader can check.

- **Your first line is a guess.** Change it as soon as strangers can't say what the thing is.
- **Once they can, keep it** until the product outgrows it.
- **The plain line is often there already:** in the README, an old description, a launch post, or how people recommend it to each other. Look before you write a new one.

## The one-line description

`<kind of thing> <for what, or what it does> <the difference, as a fact>`

- "Log viewer for Windows, macOS and Linux that opens 10 GB files in two seconds"
- "Backup program that keeps your files, encrypted, on a friend's computer"
- "Python library that reads PDF bank statements from 40 banks, and never goes online"
- "Wiki for small teams that works offline and keeps each page as a text file"

Each of them tells a stranger what it is and what sets it apart. A line fails when it has a mood, a boast or a pun where the kind of thing should be. Call that Python library "Small print, big picture", and nobody could say what it is.

## From an empty word to a full one

Behind each of these there's a fact, or there's nothing. If there's a fact, write that instead. If there isn't, delete the word.

| Word | What to write instead |
| --- | --- |
| fast, blazing fast, lightweight | How fast, doing what: "opens a 10 GB file in two seconds" |
| easy, simple, effortless | The step that's gone: "no account", "one file, nothing to install" |
| powerful, advanced, complete | What it can do that's hard |
| secure, private, safe | What can't happen: "nothing leaves your computer" |
| modern, next-generation, reimagined | Nothing |
| seamless, frictionless, just works | What it works with, by name |
| AI-powered, smart, agentic | What it does for you. The AI is how |
| all-in-one, platform, suite, solution | The one or two things people come for |
| built for developers, for teams | What they'd do with it |
| the only, the first, the best | Nothing. It can't be checked, and it's seldom so |

## Before and after

| Before | After | What changed |
| --- | --- | --- |
| "A whole new way to see your logs" | "Log viewer that opens 10 GB files in two seconds" | It says which kind of thing, and has a fact to check |
| "The fastest way to your bank data", for the Python library | "Reads the PDF statements you've downloaded already, from 40 banks. No login to hand over." | "Fastest" becomes the step you skip |
| "A CRDT sync engine" | "Makes your app work offline, and merges everyone's changes once they're back" | The technology becomes what the reader can do with it |
| "Actionable budgeting" | "See what's left to spend this week, with no spreadsheet to keep" | An adjective becomes what you do, and what you no longer do |
| "Peace of mind", for the backup program | "Keeps an encrypted copy of your laptop on a friend's, and updates it every hour" | A mood becomes a job, with a number |

They show how to fix a line, not what it earns.

## Tests for a line

Put every candidate through all of them:

1. **Cover the name.** Can you still tell what kind of thing it is?
2. **Put the nearest rival's name in.** Is it still true? Then it isn't a reason.
3. **Say it to a colleague.** Would anyone say it like that? "It's a thing that…" is often closer to the line you want.
4. **Could it be proved wrong?** If nothing could, it says nothing.
5. **Take out each word in turn.** If nothing's lost, leave it out.
6. **Cover all but the first six words**, then all but the first 120 characters. Does what's left still say what it is, and is it still true?
7. **Ask for every noun** whether the reader means the same by it as the maker does.

## Habits that give a machine away

On Hacker News these get a project dismissed. Everywhere else they make a page sound like all the others. Each is fine once, so watch for them coming back:

- three of everything: three adjectives, three short sentences, three benefits;
- "Not X. Y.", "X, not Y", "It's not just X, it's Y";
- short dramatic fragments, one after another;
- every sentence ending in "so you can…" or "without the…";
- a heading with a clever turn that needs its paragraph to be understood;
- the same shape for every heading, or every feature;
- words that are never said aloud: elevate, unlock, unleash, streamline, supercharge, effortlessly.

A plain line that says the thing beats a clever one that points at it.
