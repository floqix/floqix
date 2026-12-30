---
name: licensing
description: What we can and can't take from other projects, open source or not, into this repo, which is licensed Apache-2.0. Covers code, assets, docs, and the text of websites, READMEs, and apps, with what's free to use (ideas, features, facts, names, and terms), what may be quoted and how, what needs a license, and the required steps for taking it. Read the source's license first; if this skill has no notes on that license yet, study its full text and write them; stop and ask the user when it conflicts with Apache-2.0; keep the notices the license requires; and always strip the source project's branding and trademarks. Use this skill whenever you are about to copy, port, vendor, fork, adapt, translate, reword, or quote anything from another project, website, or document, even a few lines, write down what you learned from another product, or show its logo or a screenshot of it, and even when the user doesn't mention licenses or copyright.
---

# Licensing

This repository is licensed under **Apache-2.0** (see `LICENSE` at the repo root). This skill says what we can and can't take into it from other projects: open-source repositories, and also closed-source apps, websites, docs, and articles. As the user asked, it keeps to the facts.

Copyright covers how something is expressed, such as its code, its text, or its drawings, and not the ideas or facts in it. So we can learn from any project, but its material comes with its license: we may use it only on that license's terms, and those terms have to fit inside an Apache-2.0 codebase. Licenses grant rights to the work, not to the project's name or brand, so the brand never comes along.

## What we can and can't take

| What | Can we take it? |
| --- | --- |
| **Ideas:** a feature, how something works, a method, the general layout of a screen or a page | Yes, from any project. We build and describe them our own way. |
| **Facts:** what an app does, its price, its limits, a measurement | Yes, from any project, in our own words. |
| **Names and short phrases:** a technical term, a label, a title | Yes, from any project. A product's name or slogan can be a trademark (see "Other products' names and logos"). |
| **Quotes:** someone's exact words, credited, and no more of them than we need | Yes, from anything published (see "Quotes"). |
| **Text:** a passage, a page, a prompt, a skill | Only under its license. |
| **Code:** a file, a function, a snippet, styles, configs, tests | Only under its license. |
| **Assets:** icons, illustrations, images, videos, sounds, fonts, datasets, a model's weights | Only under its license, which can differ from the rest of the project's. |
| **Logos** and other brand artwork | Only as the owner's brand guidelines allow, and only if the user agrees. |

- **What's derived from a work needs its license too:** code you port or translate to another language, a file you adapt or rewrite closely, and text you translate, shorten, or reword sentence by sentence ([17 U.S.C. § 101](https://www.law.cornell.edu/uscode/text/17/101), "derivative work"). Writing something out from memory is copying it as well.
- **With no license, or from a closed-source project, we can't take text, code, or assets at all.** The owner can still give permission in writing, which is for the user to ask.
- **Why the first three are free:** copyright extends "to expressions and not to ideas, procedures, methods of operation or mathematical concepts as such" ([TRIPS, Article 9](https://www.wto.org/english/docs_e/legal_e/27-trips_04_e.htm)). US law leaves out facts as well ([Feist v. Rural](https://www.law.cornell.edu/supremecourt/text/499/340)), and names, titles, short phrases, and the general layout of a page ([Circular 33](https://www.copyright.gov/circs/circ33.pdf)).
- **Where that ends:** a table or a list can be protected for how its author chose and arranged the facts in it, as Feist also says, so choose and arrange them ourselves. A whole sentence isn't a short phrase: in the EU, an extract of 11 words can be protected ([Infopaq](https://en.wikipedia.org/wiki/Infopaq_International_A/S_v_Danske_Dagblades_Forening)). And a patent can cover a method, which copyright doesn't: if you come across one on what you're about to build, stop and ask the user.

## Quotes

The Berne Convention, the copyright treaty that 182 countries have joined, allows quotes from anything lawfully published, as long as they're fair, are no longer than their purpose calls for, and name their source, with the author where the source gives one ([Article 10](https://www.law.cornell.edu/treaties/berne/10.html)). In the US, fair use decides, by the purpose, the kind of work, how much of it was taken, and the effect on its market ([17 U.S.C. § 107](https://www.law.cornell.edu/uscode/text/17/107)). So:

- **Quote where the exact words matter,** such as what a term means or what a page promises. For anything else, give the fact in our own words.
- **Keep it as short as that takes,** usually a phrase or a sentence, word for word, in quotation marks, with its source's name and link beside it.
- **Count all that's quoted from one page together,** as the amount is weighed against the whole work. Quotes that add up to most of a page are a copy of it.
- **A quote says something about its source.** It isn't a way to get text for the app, the README, or the website, which we write ourselves.
- **It stays its author's:** our Apache-2.0 license doesn't cover it. It needs no license of its own, and no entry in `THIRD_PARTY_NOTICES.md`.
- **A screenshot of another app** copies its artwork, icons, and text, so treat it as a quote: only where we discuss that app, with its name and link.

## Text from sites and docs

- **Public doesn't mean licensed.** Copyright needs no notice and no registration ([Berne Convention, Article 5](https://www.law.cornell.edu/treaties/berne/5.html)), so a page that names no license is all rights reserved.
- **Docs often have a license of their own,** apart from the code's. [GitHub's](https://github.com/github/docs#license) and [VS Code's](https://github.com/microsoft/vscode-docs/blob/main/LICENSE.md) are CC BY, with MIT for code. [MDN's](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Attrib_copyright_license) are CC BY-SA, with CC0 for code samples added since August 2010.
- **How others write is free to learn from,** such as their tone, their structure, or how long their headings are. Their sentences aren't: write our own, or quote.
- **To take what a page says without its text,** note down the facts, then write from the notes, in our own order.

## Code and apps

- **Reading is allowed, whatever the license,** for any source code that its owner has published. We can learn how it works and write our own. Once ours follows theirs function by function, it's derived from theirs, and their license applies.
- **Where the license doesn't fit,** learn from the docs and from what the program does, rather than from its code.
- **Readable doesn't mean licensed.** The code in a closed-source app's files, a source map, or a leak is all rights reserved.
- **A license covers only what its giver owns.** A repository can't license what it republishes from a leak, from a closed-source app, or from another project whose notices it took out. Where something seems to come from elsewhere, find the original and go by its license.
- **Terms of use can forbid more than copyright does,** such as unpacking an app or downloading a site's pages in bulk. Read them before you do either.

## Steps for every import

For everything we may take only under its license:

1. **Find the license that actually applies.** Read it at the exact commit or release you are taking from, because projects change licenses over time. Check the root `LICENSE`, `COPYING`, and `NOTICE` files, what the README says about the license, any license file in the folder you're taking from, and the header of each file you take: a single file can carry a different license from the rest of its repository. For a page, check its footer, the site's terms, and the docs' own repository. If there is no license, the work is all rights reserved, not open source. Don't take it; tell the user.
2. **Name it by its SPDX identifier**, such as `MIT`, `BSD-3-Clause`, or `GPL-3.0-only` (list: https://spdx.org/licenses/).
3. **Open its notes** at `licenses/<SPDX-ID>.md` in this skill's folder.
   - If the notes exist, check that the source's license text is the one they describe. An added clause, another version, or any custom edit makes it a different license.
   - If there are no notes, or the text differs, study the license: read the full text from start to finish, not a summary, and write its notes from `licenses/_template.md` before going further.
4. **Check it against Apache-2.0** (see below). If it conflicts, or you can't tell, **stop**: copy nothing (take out anything already copied, and don't commit it), tell the user what you wanted to take, from where, under which license, and what conflicts, and wait for their decision.
5. **Bring the material in and do everything its notes require**, such as keeping copyright notices and marking changed files.
6. **Remove the source project's branding** (see below).
7. **Add the source's notices** to `THIRD_PARTY_NOTICES.md` at the repo root, unless they're already there (see below).

The notes are what we've learned about each license, and they're binding: follow them on every import under that license, and correct them when an import shows they're wrong or incomplete.

## Conflicts with Apache-2.0

The license's full text and its notes decide. As a starting point:

- **Usually compatible:** Apache-2.0, MIT, BSD-2-Clause, BSD-3-Clause, ISC, Zlib, BSL-1.0, CC0-1.0.
- **Always stop and ask the user:**
  - no license, or a custom or modified one
  - GPL, LGPL, or AGPL, any version: they require work combined with or derived from their code to be released under their terms
  - MPL, EPL, CDDL, and other file-level copyleft: their files would have to stay under their own license inside this repo
  - CC BY, which many docs use: it bars technical locks on the material, which Apache-2.0 doesn't, so the Apache Software Foundation takes it only in binary form and labelled (see its policy below)
  - Creative Commons share-alike, non-commercial, or no-derivatives terms, which includes code from Stack Overflow and the text of MDN (both CC BY-SA)
  - source-available licenses that restrict use, such as the Business Source License, SSPL, the Elastic License, or a Commons Clause add-on
  - anything you aren't sure about

When you study a new license, the Apache Software Foundation's third-party license policy (https://www.apache.org/legal/resolved.html) is a useful reference: it sorts many licenses by how they fit with Apache-2.0.

## Other products' names and logos

- **A name** is free to use where we mean that product: what the app runs, what it works with, or what it's compared with. A US court set three conditions: the product can't readily be identified without its name, we use no more of the mark than it takes to identify it, and nothing suggests that its owner sponsors or endorses us ([New Kids on the Block v. News America](https://law.resource.org/pub/us/case/reporter/F2/971/971.F2d.302.90-56258.90-56219.html)). So write the name in plain text, as its owner does.
- **A logo** stays its owner's, even in an icon set that's MIT or CC0. The owner's brand guidelines say what's allowed, and whether to use it is the user's decision.

## Remove the source project's branding, always

Open-source licenses cover copyright, not trademarks. Apache-2.0 says outright that it grants no right to use the licensor's names or marks, and BSD-3-Clause forbids using the authors' names to promote derived products. Shipping another project's name or logo also suggests an affiliation or endorsement we don't have. So nothing we take keeps the source project's branding:

- Rename its product names and their short forms everywhere: UI text, window titles, about screens, messages, logs, comments, and docs.
- Rename identifiers that carry the brand: package and module names, namespaces, class and function prefixes, config keys, file names, environment variables, URL schemes, and app or bundle IDs.
- Remove its logos, icons, splash images, and other brand artwork.
- Remove links to its website, marketplace, or support, and its update or telemetry endpoints.

Use this project's names or neutral ones instead.

Two kinds of names stay:

- **Required notices.** Copyright lines, license text, trademark notices (statements of who owns a mark), and NOTICE attributions stay exactly as the license requires, even though they name the original project or its authors. They are attribution, not branding, and deleting them would break the license.
- **Names the code needs to work** that belong to others, such as a dependency's package name, or a protocol, file format, or standard the code implements.

If a brand name is also something other code depends on, such as an API namespace that plugins import, ask the user before renaming it.

## THIRD_PARTY_NOTICES.md

Keep one entry per source project, holding only the notices its license requires, so they live in one place. The note at the top of the file, "What the licenses ask of us", says what we need to do and what we don't, and it's binding. In short: when you take more from a project that's already listed, leave its entry alone unless the new material carries a copyright notice the entry lacks. Don't record which of our files use the material, the commit it came from, the lines of the source it draws on, or what we changed.

```markdown
## <Source project name>

From <repository URL>, under <license name>.

<copyright notices and full license text, verbatim, unless the license's notes say otherwise>
```

This file names the source project on purpose: attribution is what the licenses require, so the branding rule doesn't apply here.
