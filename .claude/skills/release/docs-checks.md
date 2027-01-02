# What has been checked against the documentation

Before each version, the pull requests merged since the last check are held against the documentation (see "Check the documentation" in [SKILL.md](SKILL.md)). The newest line, at the top, is where that stopped. The next check starts with the first pull request merged after its commit, so that none is checked twice, and none that merged while a version was being made is missed.

| Version | Last pull request | Its merge commit | What the check led to |
| --- | --- | --- | --- |
| v1.12.0 | #386 | `b242d8325` | A new page, `skills-mcp-servers-and-plugins.md`, for #367, whose switches for each project only the guide had, and the line on them in the README and on the website |
| v1.11.0 | #373 | `e0196802c` | No check, as there was no documentation yet |
