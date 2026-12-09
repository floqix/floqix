---
name: open-source-licensing
description: Required steps for bringing anything from another open-source repository into this repo, which is licensed Apache-2.0. Read the source's license first; if this skill has no notes on that license yet, study its full text and write them; stop and ask the user when it conflicts with Apache-2.0; keep the notices the license requires; and always strip the source project's branding and trademarks. Use this skill whenever you are about to copy, port, vendor, fork, adapt, or translate code, files, assets, or docs from another repository or outside source, even a few lines, and even when the user doesn't mention licenses.
---

# Open-source licensing

This repository is licensed under **Apache-2.0** (see `LICENSE` at the repo root). Anything we take from another project comes with that project's license: we may use it only on its terms, and those terms have to fit inside an Apache-2.0 codebase. Licenses grant rights to the code, not to the project's name or brand, so the brand never comes along.

Taking something covers more than copying whole files: a snippet or a single function, code you port or translate to another language, a file you adapt or rewrite closely, and assets such as icons, images, fonts, configs, and test data. All of these derive from someone else's work and carry their license.

## Steps for every import

1. **Find the license that actually applies.** Read it at the exact commit or release you are taking from, because projects change licenses over time. Check the root `LICENSE`, `COPYING`, and `NOTICE` files, any license file in the folder you're taking from, and the header of each file you take: a single file can carry a different license from the rest of its repository. If there is no license, the work is all rights reserved, not open source. Don't take it; tell the user.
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
  - Creative Commons share-alike, non-commercial, or no-derivatives terms, which includes code from Stack Overflow (CC BY-SA)
  - source-available licenses that restrict use, such as the Business Source License, SSPL, the Elastic License, or a Commons Clause add-on
  - anything you aren't sure about

When you study a new license, the Apache Software Foundation's third-party license policy (https://www.apache.org/legal/resolved.html) is a useful reference: it sorts many licenses by how they fit with Apache-2.0.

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
