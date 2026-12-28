---
"deep-review": major
---

Add `deep-review`: several independent reviewers, every finding checked against the code, one report

Reviews a GitHub pull request or git branch at one of three sizes: `quick`, `standard` or `full`. It carries seven
reviewers of its own, and adds the built-in reviews and Codex when they are available. At the larger sizes it also
changes important lines one at a time, in a throwaway copy, to find the ones no test notices. Your own code and GitHub
stay as they are until you approve a change, and only you can start it.
