# The `codex` reviewer

Codex comes from a different family of models, so it tends to miss different things. It is one more reviewer, not a
judge: its findings are checked like any other.

## Before it runs

Check these in step 2, in this order, and stop at the first that applies. None of them stops the review.

1. **Installed?** If `codex` is not on the path, report "not installed" and link to
   [its installation guide](https://github.com/openai/codex). Do not look for it anywhere else: the user may keep it off
   the path on purpose.
2. **Logged in?** If `codex login status` fails, report "not logged in: run `codex login`". Never print the account.
3. **Allowed?** The change, the spec and the repo's standards go to OpenAI. Send them without asking only when both are
   true: `gh repo view --json visibility` says public, and the head is already there, as a pull request's head or in
   `git branch -r --contains <head>` after fetching. A commit nobody has pushed is not public, even in a public repo. If
   either is false or cannot be read, ask, and record the answer. On no, report "declined".

## The command

Write the prompt to a file outside the repo, then run this in the background:

```bash
codex exec -s read-only -C <review worktree> review --ephemeral -o <answer file> - < <prompt file>
```

- `-s read-only` goes before `review`, which does not accept it. Without it, the user's own settings decide what Codex
  may change.
- `--ephemeral` keeps the session from being saved.
- `-o` saves the final answer alone.
- The model and effort come from the user's Codex settings. Only when the user asks for others, add `--model <name>`, or
  `-c model_reasoning_effort=<level>`, after `review`.
- Do not use `--base`. It cannot be combined with a prompt, so Codex would never see the spec or the standards.

The prompt holds the scope and context from [reviewers.md](reviewers.md), then this, then the answer format from the same
file:

> Review the scope above. Report bugs, unmet acceptance criteria, broken repo standards and missing
> tests. Also judge the design: do new modules, boundaries and dependencies fit the repo's design documents and decision
> records?

Never include secrets, or what another reviewer found.

## When it finishes

- **An answer:** add its findings to the others.
- **An error, or an empty answer file:** report "failed" with the reason Codex gave, such as a usage limit.
- **Still running 15 minutes after every other reviewer has finished:** stop it and report "timed out".
