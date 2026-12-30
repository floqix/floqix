# Checking that it works

A check finds problems. It never shows that there are none. So act on a fail, and take a pass only as leave to go on to the next check. They're in the order to do them, cheapest first.

| What you want to know | What can tell you | What can't |
| --- | --- | --- |
| Is it true? | Each claim beside the product itself, by you and then by a fresh agent (1) | The old page, the README, your memory |
| Is it short enough, and does it survive being cut? | A count of its words, and the text cut where each place cuts it (2) | Reading it whole |
| Do the words say it at all? | A reader who knows nothing, answering from a short note (3) | You, as you know what it means to say |
| Could a rival say the same? | Their real pages beside yours, with the names hidden (4) | Your page alone |
| Does a skim make the case? | The headings, captions and buttons, as a list (5) | Reading the text between them |
| Do people get it? | Five people who say it back in their own words (6) | "Is it clear?", or any number of models |
| Do people want it? | What they do next (7) | Stars, opinions, a model |

1 to 5 are yours to do every time. 6 needs people, so give the user the script and offer to score the answers. 7 comes after it's published.

## 1. Every claim is true

List every claim in what you wrote, and beside each, where in the product you saw it: a file, a command's output, a page of its documentation. The old page and the README don't count, as they're often what's out of date.

- **Words that promise more than they seem to:** every, any, all, always, never, only, first, automatic, instantly, "just works", supports. Keep each only where it's so, without an exception.
- **Promises about safety, privacy and lost work** go wrong most, and cost the reader most. For each, look in the code for the case where it doesn't hold: the command line, the default setting, the file it writes beside the one it reads. Once you've found one, the heading can't say "never" either: "Opens your disk read-only", rather than "Never writes to your disk".
- **Numbers** need what was measured, on what, and by whom, on the page or a click away. One measured on the project's own test says so.
- **What's planned** isn't on the page. What's in beta says so.
- **What could cost the reader something** is said where they'd rely on it: lost work, a system it doesn't run on, an account it needs, a warning on installing.
- **Nothing is invented:** no users, quotes, logos, ratings or "trusted by".

**Then have an agent that didn't write it check it too,** for anything longer than a line or two. You'll have missed some: in seven drafts by Claude, after the writer had finished, a fresh agent with the code found three to eight claims in each that were false or went too far, and the ones looked up afterwards were all as it said. Give it the text and the project's folder, and not your reasons:

> Check every factual claim in the text below against the code in this folder, and trust the code over the documentation. Look hardest at promises about safety, privacy and lost work, and at "never", "only", "every" and "any". List each claim that's false, or that promises more than the code does, with what is so, and the file and line that show it. Leave out opinions and fair shortenings. Don't change or run anything.

Look each one up before you act on it. Then correct the claim, or take it out.

## 2. It's short, and survives being cut

```bash
d='The description'; echo "${#d} characters"; for n in 30 60 120 200; do echo "$n: ${d:0:$n}"; done
```

The first 30 characters name the kind of thing. The first 120 are the whole message. What comes after can be lost. [pages.md](pages.md) has each place's limit.

Then count the words, as you'll go over without noticing:

| | Words |
| --- | --- |
| Headline | 8, or 12 where it can't be said in fewer |
| The line under it | 25 |
| Each fact by the button | 4 |
| A README before its first section | 70 or so, besides commands |

When one is over, don't squeeze the sentence. Take a point out, and give it a place further down. Then let the cold read below decide: a line that's a few words over and understood beats a shorter one that isn't. In one job, a line cut from 33 words to 24 was read as promising something that the product doesn't do, so the 33 stayed.

## 3. A stranger gets it

You can't do this one yourself, and nor can a subagent: it starts with the project's notes in its context, so it knows the product too. Start a Claude that knows nothing, in an empty folder, with its customizations and tools turned off:

```bash
stranger() { (mkdir -p "${TMPDIR:-/tmp}/empty" && cd "${TMPDIR:-/tmp}/empty" && printf '%s' "$1" | CLAUDE_CODE_EFFORT_LEVEL=low "${CLAUDE_CODE_EXECPATH:-claude}" -p --safe-mode --tools "" --no-session-persistence --model haiku); }

glance() {
  note=$(stranger "Read this once. It's the top of a web page.

<text>
$1
</text>

Write a note of at most 25 words with what you'd still remember an hour later. Use only what the text says. Don't explain it or add anything you know from elsewhere.")
  echo "TEXT: $1"; echo "NOTE: $note"
  stranger "Someone glanced at a web page about something called Tamarin and kept only this note:

<note>
$note
</note>

Answer from the note alone, one short line each. Where it doesn't say, answer \"can't tell\". That's a useful answer, and a guess isn't.

1. What kind of thing is Tamarin? Say it in everyday words, as you'd explain it to a neighbor, without the note's own phrase for it. If you'd have to guess what the phrase means, answer \"can't tell\".
2. What would you do with it?
3. Someone has a thing like this already. What in the note could make them look at this one?"
}

top="Tamarin
The headline
The line under it."
for i in 1 2 3; do (read=$(glance "$top"); printf '%s\n\n' "$read") & done; wait
```

1. **Write the answers first**, before you see any: what it is, what you'd do with it, and why they'd look at this one, with an answer to each that sounds right but isn't, such as "a tool for developers".
2. **Give it only what a glance takes in:** the name, the headline and the line under it, about 40 words at most. The name goes on top, as the page has it. Without it, a headline can be taken for the title of an article, rather than a line about a product. Test a repository's description, a page's title and a list entry each alone, with the name on top too.
3. **Put Tamarin in place of the product's name.** If the name is meant to say what the thing is, test once with the real one.
4. **Read all three answers**, as they differ from run to run. Together they take a minute or two, and several drafts can go at the same time.

| What comes back | What it means | What to do |
| --- | --- | --- |
| "Can't tell", or a wrong answer, twice | The words don't say it. This reader is far better at reading than a person in a hurry, so people will miss it too | Rewrite, and run it again |
| Its answer to 1 is your phrase again, or vague ("something that helps teams") | It repeats words that it doesn't understand | Use a kind of thing people already know |
| "Can't tell" on 1, over a term of the trade, such as "MCP gateway" | The reader isn't in that trade. Yours may be | Keep the term if yours would search for it, and say beside it what the thing does in plain words. If they wouldn't, use a commoner one |
| The lead isn't in the note, and a detail is, such as a keyboard shortcut | The lead is a phrase in a list, or the words went to the detail | Give the lead the headline or a sentence of its own, and move the detail down |
| "Can't tell" on what you'd do with it | The words say what it is, or what it has, and leave the use to the reader | Say what happens, with a verb, unless the kind of thing says it: everyone knows what a file manager is for |
| All three right, each time | The words contain it. That's all | Go on to 4 |

Run it on what the page says today before you change anything, too. It shows the user what's wrong better than your opinion does, and gives you something to compare with.

**Don't ask it anything else.** Models are poor judges of writing, and sure of themselves:

- Not who it's for. In 125 runs it said "can't tell" 108 times, and the other times it only repeated what the text names, as in "Mac users who use Claude Code". Ask people that (6).
- Not how clear it is from 1 to 10. A model's ratings hardly follow people's.
- Not which version is better. It leans towards whichever comes second, and towards text that a model wrote.
- Not "you're a busy developer who…". Acting a part changes little. Seeing less changes a lot, which is why it answers from a note.
- And don't count runs as people. Ten that agree are one opinion repeated.

What it can do beside this is find things: "List every word this page uses without explaining it", "List every claim here with nothing to support it". Then decide on each yourself, as about half of what it lists will be fine.

## 4. A rival couldn't say it

Open the pages of the three or four products people would use instead, as they are today. Read the headline and the line under it on each, then yours, with the names left out. Could a reader tell which is yours, and why they'd want it?

- For each claim in your first screen, ask whether it's true of them as well. Check on their documentation, as they may have it and not say so.
- What's true of them too can stay as a description. It can't be the reason to pick yours.
- If nothing is left, go back to the lead ([positioning.md](positioning.md)). Better words won't fix it.

## 5. A skim makes the case

Write out the headline, the line under it, the section headings, the captions and the button labels, in order, and nothing else. Most visitors read no more than this.

- From that list alone, is it clear what it is, what it does, how it differs, and what to do next?
- Does any heading fit any product, such as "Features", "Why us", "Built for you" or "How it works" with nothing after it? Say what the section says.
- On a narrow phone, is the headline still whole, is the button still on the first screen, and can the words in the picture be read? This takes a browser. Without one, say that it hasn't been checked.

## 6. Five people say it back

Five who could plausibly use it, haven't seen it, and didn't work on it. About nine minutes each. Give the user this to read out:

> "I'm testing a page, not you. If something makes no sense, that's the page's fault, and it's what I need to hear. 'No idea' is a good answer."

1. Show the first screen for ten seconds, then hide it. Ask: **"In your own words, what does it do?"**, "Who do you think it's for?", "What else do you remember?"
2. Show the page again: "Look at it as you would if you'd come across it. Stop when you'd normally stop." Then hide it, and ask: **"How would you describe it to a colleague?"**, "How do you do this today? What would be different with this, if anything?"
3. With the page back: "What would you do next, if anything? Show me." and "What was easy or hard to understand, and why?"

Write down their words, not a summary, and don't explain or nod. Never ask "Is it clear?", as people who misread a text still say yes, nor "Would you use it?" or "Which do you prefer?", as neither answer predicts what they'll do.

Mark each question by itself against the answers you wrote first. Four of five right, and no mistake made twice, is good enough to publish. If two make the same mistake, fix that and ask five new people. If two describe it the same way, and better than the page does, that's the new headline.

## 7. After it's published

- **Write down the date, what changed and what you expect.** Then compare whole weeks before and after. A release, or a link from a popular site, moves the numbers more than a headline does.
- **Don't test two headlines against each other** on a small site. To see 5% of visitors acting become 6% takes about 16,000 visitors. With fewer, a "win" is mostly luck. Make big changes, and keep the version people could say back.
- **Count what people do:** clicks on the main button, downloads, first runs. Not stars, which are bookmarks and thanks, and not bounce rate, which each tool counts in its own way.
- **Ask everyone who gets in touch** what they thought it was before they tried it, what they used before, and what was different from what the page led them to expect. Keep their words in a file, and read it before you write the next version.
- **If people understand it and still don't try it,** stop rewriting. It's the product, the price, or who's being sent to the page. Products with clear lines have failed too.
