# Deciding what to say

The detail behind steps 2 to 6 of [SKILL.md](SKILL.md): where to find things out when there's nobody to ask, and how to choose what leads. What marketers call this is positioning. Their methods mostly come from selling business software to companies, with salespeople and customers to call. What's here is the part that works without them, and [sources.md](sources.md) says how well each rule is backed.

What you end up with is a thesis, not a fact, until people use the product. So write down what each line rests on, and what would change it.

## Where to look when there's nobody to ask

| Question | Look in | It counts when |
| --- | --- | --- |
| What does it do today? | The product running, then its documentation, code, tests, changelog and releases | You saw it work, or found it in the current version's code |
| What do people want done, and in which words? | Threads that ask "is there a tool that…" or "how do I…", what a search box suggests, issues that describe a use, reviews of similar products | Two people who don't know each other want the same |
| What would they use otherwise? | Threads that ask for recommendations, "alternative to" and "vs" pages, what the product imports from, what the maker used before | Someone weighed it up for this job |
| What's wrong with that? | Its middling reviews, and the most wanted of its open issues | The complaint comes back, and this product's design answers it |
| What does only this do? | Each alternative's own documentation, changelog and prices | You read it there, and noted the date |
| Does the kind of thing have a name? | The alternatives' first lines, lists and directories, and the words people ask in | They mostly say the same one |
| Is there a better line already? | The old page read from the bottom up, launch posts, how people recommend it to each other | It's a plain sentence that somebody already wrote |
| What nearly stops people? | Questions about price, systems, safety, licenses and how to get out again | It's asked more than once |

- **Look for the few who love it.** What they use it for is often not what the page leads with, and it's the best candidate for the lead that you'll find.
- **Record "three people in two threads", never "users want".** The people who write in a project's issues are only some of those who use it.
- **Don't play the customer yourself,** or have a model do it. That gives the usual answer, with more confidence than it deserves.
- **Ask the maker what can't be found**, all at once and once only: What did you use before you made this, and what made you stop? Who loves it, and what for? What did you leave out on purpose? Who shouldn't use it? If people remember one thing, what should it be? If they can't be asked, their launch post and their replies in threads say most of it. If those don't, go on with your best guess and say that it's one.

## The name for the kind of thing

Settle this before any other word. The first name people get for a new thing decides what they expect of it, and a second name later doesn't undo it.

- **Use the one people already use,** from the alternatives' first lines and from what people search for. An exact term that nobody knows goes in the second line or the documentation.
- **Test it by what it makes people assume.** List five things a reader would expect of a "file manager" or a "launcher". If two aren't true here, try another, or lead with the job. A tool for scheduling meetings that calls itself a calendar gets compared with calendars, and loses.
- **Not "platform", "solution", "suite", "ecosystem", "infrastructure" or "layer"** alone. They tell a user nothing. A narrower word in front of a known one is what works: "Git client for monorepos".
- **Don't invent one.** Nobody searches for it. Where there's truly no name, say what it does in plain words, then what it's nearest to and in what way: "like a calendar, but it books the room too".
- **The same one everywhere:** the headline, the description, the page's title, the README. Two names read as two things.

## What people would use instead

- **Two to four, and no more.** You can list thirty in a minute, but someone choosing weighs two or three. Keep those that somebody has publicly weighed up for this job.
- **Count what isn't a product:** by hand, a script, a spreadsheet, the tool that's built in, and doing nothing. For a new kind of product that's the real rival, and other newcomers hardly matter.
- **Note what each one leads with,** in your own words, with the link and the date. You'll need it to choose the lead, and again for the check in [checks.md](checks.md).

## What sets it apart

Make a grid of what it does against what the alternatives do, and mark each row:

| Mark | What it means | What it's good for |
| --- | --- | --- |
| **Only this** | None of the alternatives does it | The lead, if anyone wants it |
| **Only this together** | Each part exists somewhere, and nowhere all at once | The lead too. It's the commonest real difference, and the easiest to miss |
| **Better here** | They all do it, and you can show by how much | The lead only with a number and how it was measured |
| **Everyone** | Nearly every one does it | Once, in passing. The name of the kind of thing has already promised it |
| **Better there** | An alternative beats it | The questions, or a comparison. Know it before a reader tells you |

- **A difference in kind beats a difference in degree.** "Works without an account" beats "easier to set up".
- **Look at what's old and dull,** at pairs of features, and at what people had accepted that they no longer have to. What's newest, and what took the most work, is seldom what sets it apart.
- **Things that aren't features count:** what it runs on, where the data stays, the price, the license, who's behind it. "Open source" sets a product apart only where the others aren't. Better to say what that lets the reader do, such as run it on their own server.
- **Rare isn't enough.** Ask of each: would someone pick this product for this alone? If not, it answers a worry, or it's a detail.
- **Never print "the only" or "the first".** There's nearly always another, and nobody gains anything from it.

**If you find no difference,** say so to the owner, as it's theirs to decide what to do about it. Then say plainly what it is and exactly who it's for. A clear page about an ordinary product does better than an invented difference.

## So what?

For each thing that sets it apart, say what the reader can now do, or no longer has to. Climb one step at a time, and stop at the last answer that an alternative couldn't give too:

| Step | Example: a log viewer for huge files |
| --- | --- |
| What it has | It reads only the part of the file that's on the screen |
| **What that spares you** | No waiting for the file to load, and no splitting it first |
| **What you get** | A 10 GB log opens in two seconds, and you can search it at once |
| Why that's good | You find the error before the meeting |
| What anyone wants | Work faster, save time |

- **Lead with the two in bold, and prove them with the first.** The last two could be on any page.
- **People who know the subject** judge by what it has and does, and would rather work out the good of it for themselves. For **everyone else**, add what it's good for.
- **The more unusual the thing, the more it has to be explained:** say when you'd want it.
- **When a line falls flat, add the detail that makes it true,** not a bigger promise. Behind every "fast", "easy" and "simple" there's a number, a step you skip or a thing you no longer need. Say that.

## The reader

One, described by their situation rather than a job title: "someone whose log file is too big for their editor", not "developers". Choose the one who'd gain most from what sets it apart, and for whom its limits matter least. It's the person who'll install it, not the one who'd invest in it.

Where there are two quite different readers, or several products, each gets a page of its own. The home page leads with the one that most people come for, and sends the others on in a line. A page that speaks to all of them says little to any.

What they already know decides where to start:

| They'd say | They know | Start with |
| --- | --- | --- |
| "How do I…?", "Is there a way to…?" | The problem | The job, and how this does it |
| "Is there a tool that…?" | That there are tools | The job, then the kind of thing |
| "Best … for …" | The kind of thing | The kind of thing, and the one difference |
| "X or Y?", "Alternative to X" | The products | The difference from X |
| The product's name | The product | What it is in a line, then what to do next |

If you can't tell, assume that they've never heard of this product and have something that works already.

## Which lead

| Lead with | When | What can go wrong |
| --- | --- | --- |
| **The kind of thing, and the difference** | People look for it by name. The safe choice for a product nobody knows | In a crowded field, the difference has to be one the others can't claim |
| **The job, and the difference from how it's done now** | Most people do the job some other way, or the kind of thing has no name yet | "Automate your work" isn't a job. Name the task |
| **"Alternative to X"** | Nearly everyone would name the same X, and the reader is likely to know it | It's believed less, ties you to X, and some lists refuse it. Follow it at once with a fact that can be checked |
| **The difference alone** | The place gives the kind of thing already, such as a heading in a list | It says nothing once it's quoted anywhere else |
| **The problem** | There's time: an article, a talk. Seldom a home page | Visitors came to find out what the thing is |
| **The result** | The product is famous, or only this product could give that result | "Sounds good, but what is it?" |

Whichever it is, the headline and the line under it say **what it is and how it differs, between them**. If the headline doesn't name the kind of thing, the line under it does, in its first words.

Draft two to four *different* leads, not one lead in several wordings. For each, say what would make it the right one. Then recommend one.

**The lead isn't always where people start.** What sets a product apart can be something they'd turn on in their second week, such as running it on a server, while on the first day they just open it on their laptop. It can still lead. But have the line under it or the first section say what they get on day one, or those people will think that it isn't for them. If you can't tell where most of them start, ask the user.

## One lead, three supports

- **One lead.** Each further purpose makes a product seem worse at all of them.
- **At most three supports near the top,** each about as strong as the others. When readers know they're being sold to, a fourth claim starts to raise doubt about all of them. More proof of the first claim does more than a fourth.
- **A weak extra isn't free.** It takes room and attention from the strong ones.
- **Admitting a limit makes the rest easier to believe,** and hasn't been found to put people off. Say what it needs, or what it doesn't do, after the good points and beside the claim it belongs to.
- **Whatever would stop someone comes after the reasons:** what it costs, what it runs on, where their data goes, how to get out again.

## When it has to change

Most new features don't change the message: they go under a point that's already there. These do change it:

- the product gives people something new, or stops giving them something;
- an alternative now does what only this did, which you won't notice unless you look;
- people start to use it for something else, or ask for things it was never meant to do;
- people keep asking the same question, or describe it in quite other words than the page does.

"We're tired of it" isn't one of them. The people who make a product tire of its message long before most readers have seen it once. Look again every six months, or every two or three in a field where new rivals come out each week, and write the next date on the message sheet.
