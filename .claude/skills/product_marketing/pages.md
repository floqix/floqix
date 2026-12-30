# What goes where

What each place has room for, who meets it there, and what goes first. Write the message once, on the sheet in [SKILL.md](SKILL.md), then fit it to each place from there.

- [One message in six sizes](#one-message-in-six-sizes)
- [The home page: the first screen](#the-home-page-the-first-screen)
- [The home page: below it](#the-home-page-below-it)
- [What changes with the kind of product](#what-changes-with-the-kind-of-product)
- [The rest of the site](#the-rest-of-the-site)
- [The README](#the-readme)
- [The repository](#the-repository)
- [Search results and shared links](#search-results-and-shared-links)
- [Lists, package managers and stores](#lists-package-managers-and-stores)
- [Launch posts](#launch-posts)
- [Notes that tell agents and contributors what it is](#notes-that-tell-agents-and-contributors-what-it-is)
- [Finding every place](#finding-every-place)

## One message in six sizes

Every place cuts from the end, so each size starts with what the thing is. An example, for a made-up log viewer:

| Characters | Where it fits | What it holds | Example |
| --- | --- | --- | --- |
| 30 | What Google has room for of a repository's description, an app store's subtitle | The kind of thing, narrowed by a word or two | Log viewer for huge files |
| 60 | A page's title, Product Hunt's tagline | The kind of thing, and what it's for or how it differs | Log viewer that opens 10 GB files in two seconds |
| 80 | Package managers and most lists, a Hacker News title | The same as a plain noun phrase: no name, no article, no praise | Log viewer for Windows, macOS and Linux that opens 10 GB files in two seconds |
| 120 | A repository's description, a search result on a phone | The whole message, in one sentence | Log viewer for Windows, macOS and Linux that opens a 10 GB file in two seconds and follows it as it grows. |
| 200 | Link previews, the part of a store's text that shows | The 120, and a second sentence that can be lost | … Search a whole folder of logs at once. Free and open source. |
| A paragraph | The README's opening, a store's description | A first sentence that works alone, then the supports | |

If it takes more than 80 to say what the thing is, the idea isn't clear yet. Go back to the lead.

## The home page: the first screen

```
 Name                                        Docs    Source

 The headline. What it is or does, and how it differs.

 The line under it. Whatever the headline left out: what
 it is, what you do with it, for whom.

 [ The next step ]    Source or docs, quieter
 Systems · price · license · what it needs · how early it is

 The picture. The product doing what the headline says,
 large enough to read.
 ........ the top edge of the next section shows here .......
```

| Part | Its job | Room | It goes wrong when |
| --- | --- | --- | --- |
| **Headline** | Say what it is or does, and the difference | 4 to 8 words, 12 at most | It's a slogan, a rival could print it, or it takes the line under it to explain it |
| **The line under it** | Whatever the headline left out. The kind of thing is in its first words, if the headline didn't name it | One or two sentences, 15 to 25 words | It says the headline again, or strings features together |
| **Button** | The next step for someone who's convinced | One, as a verb and what you get: "Download for Windows", with the other systems under it. A second, quieter one at most | It says "Get started", which people take for "tell me more", or it asks for a demo or an account for something they could just try |
| **Facts by the button** | Can I use it? | Three to five, of four words at most: "No account", "macOS 15 or later". The price is always one, "free" too | They're in the pitch instead, they've grown into sentences, or one's missing that would stop someone after the download |
| **Picture** | Show the lead happening, and that it's real | The product itself, one thing going on, understood in two seconds, words large enough to read | It's art, a laptop on a desk, an empty window, or the one feature that every rival has |
| **Proof** | Why believe it | One strong thing: a number and where it's from, a name the reader knows | It's a row of logos nobody knows, or a small count of stars |

- **Between them, the headline and the line under it say what it is, what it does and how it differs.** Which says which is open. What isn't open is that one of the two names the kind of thing.
- **Look at the design before you write the headline.** The size of the type and the width of its column decide how many lines a headline takes, and a good one that wraps onto four pushes the button off the screen. Where yours doesn't fit, the user chooses: fewer words, or smaller type.
- **The words come before the picture**, in size and in loading. A glance goes to whatever is largest, and a picture can't say what kind of thing it is by itself.
- **The strongest point is on this screen.** It often waits further down: that nothing leaves the computer, that it's free, or open source, or needs no account. Read the page from the bottom up to find it.
- **Nothing sits above the headline** that isn't about the product: no news, banner, request for money or cookie wall that covers it.
- **A video or an animation can't carry the message.** Most people don't press play. What it shows has to be said beside it too.
- **On a phone** it's the headline, the line under it and the button, in that order, with nothing of these below the screen's edge.

## The home page: below it

Each section answers one question, and its heading gives the answer rather than the topic: "Your files stay on your computer", not "Privacy". This is the order people ask in, and the one they're used to. Leave out what the product doesn't need:

1. **The lead, shown.** How it does what the headline says, with a picture.
2. **The supports**, two or three, strongest first, each with its own picture beside it.
3. **How it works**, in three or four short steps, if someone couldn't picture it.
4. **Everything else it does**, as a plain list. What's expected of its kind goes here.
5. **What would stop someone:** price, data, systems, limits, how to get out again. As questions, in their words.
6. **The next step again**, with one line of what it is, for those who read to the end.

| Section | It earns its place when | Leave it out when |
| --- | --- | --- |
| The problem | The difference makes no sense without it. Then a line or two | They came looking for this kind of thing, and know the problem |
| How it works | They couldn't picture it, or wouldn't believe it | It's obvious from the picture |
| A comparison | People are choosing between this and things they can name, and you've checked every cell on the other's own page. It has a date, only the rows that decide, and at least one that the other wins | You'd have to introduce the other product, or can't keep it true. "If you need X, use Y" may do |
| Logos, quotes, numbers of users | They're real, you may use them, and they'd impress someone who has never heard of the product | There are none, or they're small. It isn't missed. Never invent one, and don't quote a friend or a colleague without saying who they are |
| Pricing | There's a price | It's free: say so by the button |
| Questions | Three to six that people really ask, and that fit nowhere above. The answer is in its first words | They're there because other pages have some. If one asks what it is, who it's for, what it costs or what it runs on, the top of the page has failed |
| Who makes it | It touches money, health or private data, or nobody knows the name | |

**A product with no customers yet** isn't short of proof. It has the product: a picture or a recording of real work, something to try on the page, a number you measured with how to measure it again, the code, how often it's released, who makes it, and what it can't do yet. Saying "it's early" by the button costs less than having it found out.

**Where to put the effort:** the first two screens. The average visitor to a software site sees less than half of a page, so whatever a newcomer needs to decide is on those two, and what's further down is for those who are nearly convinced. Down there, moving sections about has rarely changed anything that could be measured, so don't argue over it.

**How long:** as long as there are questions, and no longer. Length by itself doesn't lose people: those who are choosing software leave because something's missing more often than because there's too much. Cut every section for which you can't name the question it answers. For a new product, a sentence, a picture, a few short blocks and the button are enough to start with.

**What would stop someone** is much the same everywhere. Check the page against the list: I can't tell what it does. I wouldn't use this. How is it different from the one I know? What does it cost, and what stays free? Where does my data go? Will it still be here next year? What do I need first, and how do I get rid of it?

## What changes with the kind of product

| | The picture | The button | By the button |
| --- | --- | --- | --- |
| **An app to download** | Its window, with a real task in it | "Download for" their system | Systems, price, license, whether it needs an account, what it sends, and anything their system will warn about |
| **A command-line tool** | A command and what it prints | The install command, to copy | Systems, license, what has to be there first |
| **A library** | The smallest example that does something real, with its result | The install command, to copy | License, latest release, what it works with |
| **A hosted service** | A real screen, or a live one to try | "Try it" or "Start a free trial" | Price, whether it wants a card, where the data is kept |

- **Developers** trust their own hands most, then colleagues, and a maker's page far less. So the page has to make sense at once, answer what could rule the product out, and get them to try it, with nothing to fill in or sign up for before that. Sales talk ends the visit. They look at the license, the date of the last release and who answers, and a new project can have all three.
- **Everyone else** goes by price, friends, reviews and how many others use it. One download button or a store, and what they get from each thing as well as what it does.
- **How early it is** goes in a sentence that says what that means for them, such as "settings may change between versions". "Beta" alone tells most people nothing, and saying it plainly puts few off.

## The rest of the site

- **Every page is somebody's first.** Its title and first lines say what the product is as well as what the page is about.
- **A download page** is for people who've decided. Leave it bare: the button, the system, the version, the size, what to expect on installing.
- **The page for a missing address** says plainly that there's no such page, what the product is in a line, and links home.
- **The footer** repeats the one line and the next step, and has what people go there to find: license, contact, source, who makes it.

## The README

It does two jobs: at the top it's the home page for people who come through the repository, and below that it's the manual, unless there's a site for that. So keep what people need in it, and let the order and the pictures say what counts.

Nearly every README says what the thing is and how to run it. Three in four never say why you'd choose it, and four in five leave out how finished it is. Those two are the ones to get right.

**Keep what comes before the first section to about 70 words,** besides pictures and commands, which is under 20 seconds of reading. It's points 1 to 3 below, and nothing else: how it works, the settings, the limits and the steps each wait for a section of their own.

1. **The name, then one plain sentence** of what it is, what it does and how it differs. No badges, quote or "Welcome to" before it, as this sentence gets used in search results and package lists. A few badges that prove something can follow it: the version, the build, the license.
2. **A picture or a short recording** of the lead happening. For a library, the shortest example that does something real.
3. **What it runs on, its license, how early it is,** and the download or the install command.
4. **What it does:** the lead, then the supports, each with a picture where one helps. Then the plain list.
5. **What it needs, and what it doesn't do.** When to use something else, if people ask.
6. **Using it, building it, contributing, the license.**

Where installing is one command, it can come before what it does, as many developers go for it first.

## The repository

- **The description is the repository's headline.** On a computer, every row of files comes before the README, and on a phone the description does. Search on GitHub reads the name, the description and the topics, and not the README. So its words are the ones people would search for.
- **What to put in it, in this order:** the kind of thing, what it's for or what it works with, by name, and the one difference. Then, where there's room, what could rule it out: the systems, or how early it is. Leave out what the page shows beside it, such as the license, the language and the stars. "Open source" earns its place when the others aren't, or when the line will be read somewhere else.
- **The first 30 characters name the kind of thing.** The message is whole by 120. The limit is 350, but it's cut at about 120 on the card for a shared link, 140 in search and 200 in a link preview.
- Don't start with the product's name, as it's always shown beside it, or with an emoji. "A" and "The" can go too. No `:shortcodes:` or straight quotation marks, as they come out as code in titles and previews.
- **Topics:** up to 20. The kind of thing, what it works with, the language, the systems.
- **Social preview image:** 1280 by 640 pixels, under 1 MB, showing the product and what it is in a few large words. Without one, a shared link shows the card that GitHub makes for every repository.
- **Fewer files in the root** bring the README further up the page.
- **A release's notes** start with a sentence on what the product is and what's new for its users, as the first 200 characters are what a shared link shows.

## Search results and shared links

- **Title:** 50 to 60 characters, the page's own subject first and the product's name last. Make it agree with the headline, or Google is likelier to write its own.
- **Description:** up to 155, the message in the first 120, a different one on each page. Google writes its own two times in three, from the page. So the first paragraph under the headline has to work there too.
- **`og:title`** says what it is, without the brand, which goes in `og:site_name`. Some apps show nothing but the title and the picture, so each has to work alone.
- **`og:image`:** 1200 by 630 pixels, the product itself and a few large words at most.
- **For AI assistants**, write facts as sentences that make sense alone, with the product's name in them: "*Name* is a … for … that runs on …". They quote about that much. Special files and markup do nothing that a plain page doesn't.

## Lists, package managers and stores

Someone else keeps these, and has rules. Read the place's own before you write for it. What nearly all of them share:

- what it is, to someone who has never heard of it, in at most 80 characters;
- no name, no article at the start and no praise, as in [Homebrew's guidelines](https://docs.brew.sh/Description-Guidelines);
- nothing that the list says already: no "macOS app" in a list of macOS apps, no "open source" where everything is;
- nothing that's only planned.

They differ on "alternative to X": Homebrew, Apple and Chrome refuse it, and awesome-selfhosted asks for it. And on verbs: package managers want a noun phrase ("Terminal multiplexer"), stores for everyone want what you do with it ("Edit documents").

| Place | Limit | Note |
| --- | --- | --- |
| Homebrew, Debian, Arch, F-Droid, Google Play's short description | 80 | Homebrew refuses adjectives such as "modern", "powerful" and "lightweight" |
| Flathub | 35 | Not technical. A verb and what it acts on |
| Docker Hub, the MCP registry | 100 | What it's for, not how it's built |
| Chrome Web Store | 132 | No superlatives, no other products' names |
| Product Hunt | 60, then 500 | With only the name and this, does someone know what it does? |
| Apple's App Store | 30 and 30, then 4,000 | No claims that can't be checked, prices or other apps. The first sentence is what shows |
| Microsoft Store | 270 of the short description shows | The name can't have a description in it |
| VS Code Marketplace, npm, PyPI, crates.io | A line or two | npm takes the README's first paragraph if there's none |

Passing the rules isn't enough. "Productivity software for teams" breaks none of them, and doesn't say what the thing is.

## Launch posts

- **Hacker News** refuses text that a model wrote or touched up, and so do several awesome lists. For those, give the user the facts, the rules and what readers will ask, and check what they've written. Don't draft it.
- **A Show HN title** says what it is and what it does, plainly. The post says who made it, why, what's different, and what isn't done.
- People who come from a launch are among the least patient, so what they click has to say what it is by itself.
- Each community has its own rules on promotion. Read them first, and anything posted is the user's to post.

## Notes that tell agents and contributors what it is

The first paragraph of a `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md` or a contributing guide. No selling here, but it does more than it seems to: an agent takes its idea of the product from the first description it reads, and writes it back into everything else. An old line there puts the old message back on every page.

- The 120 or 200 version from the sheet, in the same words as everywhere, and where to find the rest.
- What it isn't, where that's a common mistake.
- What may not be claimed, and how early it is.

## Finding every place

Search the whole project for two or three unusual words of the old line, in quotes, and not only for the whole line, as it's been reworded along the way. Then go through these:

- **Repository:** description, topics, website field, social preview image, the README's first lines and picture, the organization's page.
- **Site:** the title, the description, `og:` tags, the text in the preview image, structured data, headline, footer, every other page's title and first lines, the feed, `llms.txt`.
- **The product itself:** the manifest (`package.json`, `Cargo.toml`, `pyproject.toml`), the installer, the About window, `--help`, the first-run screen, the desktop entry.
- **Notes:** `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, the contributing guide, design notes, any skill that quotes the line.
- **Elsewhere:** package managers, stores, lists, profiles, launch posts, the documentation's first page.

Change them together. What's outside the project needs the user, as it's public the moment it changes.
