# After the report

The review is finished and nothing has been changed. Ask one question: **is this code yours to fix, or are you reviewing
it for someone else?** With no findings, say so and skip to whichever part still applies.

## Problems that were already there

If the report lists any, ask once what to do with them:

- **Leave them** in the report. Suggest this for Minors and Nits.
- **Draft issues.** Suggest this for Blockers and Majors.
- **Fix them here,** if the code is the user's. Say that this widens the pull request.
- **Mention them in the review,** if it is someone else's.

A mix is fine, such as "issue for O1, leave the rest". Before drafting an issue, search the open ones for the same
problem and link that instead. Use the repo's issue template. Show each issue's exact title, labels and text, and create
it only after a yes. Never put details of a security hole in a public issue: follow the repo's security policy.

## If the code is the user's: plan the fixes

1. **Choose.** Ask which findings to fix: everything, everything except Nits, or Blockers and Majors only. Accept any
   other choice in plain words, such as "skip `simplify`" or "drop F4". A finding left out stays in the plan as declined.
2. **Settle the decisions.** Where a finding can be fixed in more than one sensible way, give the options, your pick, and
   each one's effect on the public API. If a fix would break the API, say so plainly, and say whether another would not.
3. **Write the plan** as `<key>-plan-<round>.md` beside the report. Each item names its finding, the file, what will
   change, its effect on the API, and **the test that fails without it**. If no test is possible, say why. Put items that
   touch the same file together.
4. **End the plan with one closing check,** done after every fix: does the release entry still match, are the pull
   request's title and description still true, and are the docs still right?
5. **Show the plan and wait for a yes.** Then work in the user's checkout of that branch. If the branch is not checked
   out, or its tip is not the head reviewed, say so and ask where to work. Never switch branches unasked. A fix that
   changes behavior is done only when its test has been seen to fail without it and pass with it.
6. **Report** each item as done or not done. Committing, pushing and editing the pull request each need their own yes.

Suggest a later round for the fixes, with its exact command: `<number or branch> quick --since <head reviewed>`.

## If it is someone else's: post the review

Offer this only when the target is a pull request. If the code is the user's own, do not suggest it, but do it if asked.

1. **Choose.** Start with every confirmed or likely Blocker, Major and Minor. Leave out Nits unless asked, and refuted
   findings always. Accept changes in plain words.
2. **Check for repeats.** Read the pull request's existing reviews and comments, and drop what someone already raised.
3. **Check the head.** If the pull request has new commits since the review, say so and offer another round first.
4. **Draft one review** with the event `COMMENT`. Use `APPROVE` or `REQUEST_CHANGES` only if the user asks.
   - A body of one or two sentences on the overall state. Problems that were already there go at the end, marked as not
     blocking.
   - One comment for each finding, on its line: the severity, what is wrong, the failure scenario, and the fix or test.
     Say so when the fix would break the API.
   - A finding whose line is not in the diff goes in the body, with its file and line.
   - Write each paragraph as one line, because GitHub shows every line break.
5. **Show all of it exactly as it will appear,** each comment with its file and line. After any change, show it again.
6. **Post only after a yes,** in one call, with the payload in a file in the notes folder:

   ```bash
   gh api repos/<owner>/<repo>/pulls/<number>/reviews -X POST --input <payload file>
   ```

   The payload holds `commit_id` (the head reviewed), `event`, `body` and `comments`, each comment with its `path`,
   `line`, `side` and `body`. Use the side `RIGHT`, or `LEFT` for a deleted line.

7. **Give the review's link.** Once the author has pushed fixes, suggest `<number> quick --since <head reviewed>`.
