# Apache License 2.0 (Apache-2.0)

- **Studied:** 2026-11-27, from https://www.apache.org/licenses/LICENSE-2.0.txt (the same text as this repo's `LICENSE`)
- **Fits this repo's Apache-2.0:** Yes, because it is the same license. Section 2 lets us copy, modify, and distribute the work and derivative works, and the end of section 4 lets us license our own changes as we choose, as long as the original material keeps to these terms.

## What we must do when we take material under it

- **Give recipients a copy of the license** (4a). Our root `LICENSE` is this exact text, so it covers the source in this repo. In `THIRD_PARTY_NOTICES.md`, write "License text: see LICENSE" instead of a second copy. Builds we ship must include the license too.
- **Mark every file we change** (4b) with a prominent notice that we changed it, such as a comment near the top: `Modified from the original: <what changed>.`
- **Keep their notices** (4c): every copyright, patent, trademark, and attribution notice in the files we take, except notices about parts we didn't take. Leave existing Apache license headers as they are.
- **Carry their NOTICE file** (4d): if the source has a `NOTICE` file, copy the attributions in it that relate to what we took into the `NOTICE` file at our repo root, creating it if needed. The license also allows the docs or an in-app notices screen, but one `NOTICE` file keeps it all in one place. Builds we ship must include it too.

## What it forbids or doesn't grant

- **No trademark rights** (6): no use of the licensor's trade names, trademarks, service marks, or product names, except as needed to describe where the work came from and to reproduce the NOTICE file. That is why the source's name may appear only in `NOTICE`, `THIRD_PARTY_NOTICES.md`, and the notices we keep in files.
- **The patent license can end** (3): the contributors' patent license ends for anyone who sues claiming the work infringes a patent.
- **No warranty or liability** (7, 8). If we ever offer a warranty or support for it, we do so for ourselves only and must cover the contributors against any claims that brings (9).

## How to recognize it

- Title block "Apache License, Version 2.0, January 2004", sections 1 to 9, "END OF TERMS AND CONDITIONS", then an appendix with a boilerplate file header.
- Files often carry only that boilerplate header ("Licensed under the Apache License, Version 2.0 ..."), which puts the file under this license.
- Different licenses that need their own notes: Apache 1.0 and 1.1, and `Apache-2.0 WITH LLVM-exception`. Any extra clause, such as a Commons Clause add-on, makes it a different license: stop and ask.

## Learnings

- Trademark notices (4c) are kept even though branding is removed: a notice saying who owns a mark is attribution, while using the mark is branding.
