# MIT License (MIT)

- **Studied:** 2026-11-27, from https://github.com/electron/forge/blob/48f38bb11debbd16737071f20784ff9c09ec502c/LICENSE (the same file Electron Forge ships in its 8.0.1 npm packages), checked word for word against the SPDX reference text at https://spdx.org/licenses/MIT.html
- **Fits this repo's Apache-2.0:** Yes, because it is permissive. It lets us use, copy, modify, merge, publish, distribute, sublicense, and sell the software, and its only condition is keeping its notice. The Apache Software Foundation lists it in Category A, the licenses whose material may be included in Apache-2.0 products (https://www.apache.org/legal/resolved.html).

## What we must do when we take material under it

- **Keep the copyright notice and the permission notice** with every copy or substantial portion of the software. This is its one condition. Copy the source's copyright line and the full license text, verbatim, into the source's entry in `THIRD_PARTY_NOTICES.md`, and leave any copyright or license header in the files we take as it is.
- **Ship the notices in builds.** Builds and installers that contain the material must include `THIRD_PARTY_NOTICES.md`.
- Nothing more. Unlike Apache-2.0, it doesn't ask us to mark changed files or carry a NOTICE file, and our own changes can be under Apache-2.0.

## What it forbids or doesn't grant

- **No trademark rights:** it grants rights in "the Software" only, so it gives no right to the authors' names, product names, or logos. The skill's branding rule applies in full.
- **No express patent license**, unlike Apache-2.0 section 3.
- **No warranty or liability:** the software comes "AS IS", and the authors and copyright holders aren't liable for any claim arising from it.

## How to recognize it

- It starts "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software")", has one condition ("The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software."), and ends with an all-caps "AS IS" disclaimer.
- The heading varies ("MIT License", "The MIT License (MIT)", or none) and the copyright line names the holder. Neither changes the license. "Expat" is another name for the same text.
- Different licenses that need their own notes: MIT-0 (drops the condition), X11 (adds a clause against using the holders' names in advertising), the other SPDX `MIT-*` variants, and ISC and 0BSD, which are similar but worded differently. Any added clause, such as a Commons Clause or a field-of-use restriction, makes it a different license: stop and ask.

## Learnings

- A repository's MIT license can leave some of its files out. Primer's Octicons (https://github.com/primer/octicons) puts its code under MIT, but not GitHub's logos, such as `mark-github`: its README's license section says GitHub's logo guidelines apply to those (https://brand.github.com/foundations/logo). They're trademark rules, not a license, so using the mark is the user's decision, and it needs no entry in `THIRD_PARTY_NOTICES.md`. Read the license section of a repository's README as well as its `LICENSE`.
- Project scaffolders count as imports. `create-electron-app` copies its templates' files verbatim into the new project, so those files come with Electron Forge's MIT license and need an entry in `THIRD_PARTY_NOTICES.md`. The `"license"` the template writes into the new `package.json` is only a default for the new project: set it to `Apache-2.0`.
