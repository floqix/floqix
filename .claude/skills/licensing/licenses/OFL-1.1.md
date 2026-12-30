# SIL Open Font License 1.1 (OFL-1.1)

- **Studied:** 2026-12-19, from https://github.com/google/fonts/blob/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/sofiasans/OFL.txt (the same text ships for Sofia Sans Extra Condensed and, with its own copyright line, Martian Mono in that commit), read in full
- **Fits this repo's Apache-2.0:** Only if the user agrees, because condition 5 keeps the font files under the OFL inside this repo, which is the file-level copyleft the skill says to stop and ask about. Documents made with the fonts, such as our web pages, are not affected, and the Apache Software Foundation allows OFL fonts in Apache products in binary form (Category B, https://www.apache.org/legal/resolved.html).

## What we must do when we take material under it

- **Ship the notice and the license with every copy** (condition 2): the copyright line and the full license, either as a text file beside the font files or in the fonts' metadata. Put the font's `OFL.txt`, verbatim, in the folder that holds its font files, and copy its copyright line and the license text into the font's entry in `THIRD_PARTY_NOTICES.md`.
- **Keep the fonts under the OFL** (condition 5): never relicense the font files under Apache-2.0 or anything else, and say in `THIRD_PARTY_NOTICES.md` that they stay under the OFL.
- **Don't sell the fonts by themselves** (condition 1). Bundling them with our software or site is allowed.
- **Check for Reserved Font Names**: the names listed after the copyright line ("with Reserved Font Name ..."). A modified font, which includes a subset or a converted format such as the WOFF2 files Google Fonts serves (the definition of "Modified Version" covers "changing formats"), may not use a reserved name as its primary font name (condition 3). The Sofia Sans and Martian Mono texts above reserve no names.

## What it forbids or doesn't grant

- **No endorsement:** the authors' and copyright holders' names can't promote a modified version, except to credit them (condition 4).
- **No selling the font on its own** (condition 1), and **no other license** for the fonts (condition 5).
- **No warranty:** the fonts come "AS IS", and the disclaimer covers copyright, patent and trademark infringement too.
- **Termination:** the license ends if any condition isn't met.

## How to recognize it

- The heading "SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007", a PREAMBLE, DEFINITIONS that name "Font Software", "Reserved Font Name", "Original Version" and "Modified Version", five numbered conditions, then TERMINATION and DISCLAIMER.
- The copyright line above it changes per font and may add "with Reserved Font Name ...". The link to the FAQ may be http or https. Neither changes the license.
- OFL-1.0 is a different version and needs its own notes. Any changed condition makes it a different license: stop and ask.

## Learnings

- Google Fonts keeps each family's `OFL.txt` and `METADATA.pb` in `ofl/<family>/` of https://github.com/google/fonts. The copyright line in `METADATA.pb` can differ from `OFL.txt` (Martian Mono: 2020 against 2021); copy the one in `OFL.txt`, which is the notice that ships with the fonts.
