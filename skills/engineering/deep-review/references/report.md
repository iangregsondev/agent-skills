# The report

## Severities

| Severity    | What it means                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Blocker** | A wrong result, lost data or money, a security hole, a failing build or test, or something the repo's rules forbid outright.                            |
| **Major**   | A real bug on a path that can be reached, new behavior without a test, a repo rule broken in what ships, or a release entry that is missing or too low. |
| **Minor**   | It works, but is fragile, misleading or harder to maintain than it needs to be.                                                                         |
| **Nit**     | Style or naming, with no change in behavior.                                                                                                            |

A finding with no concrete failure scenario is a Nit or nothing. A claim about speed, memory or size gives a number and
how it was measured, or says "not measured".

## Order

1. **Heading:** the target, the round, the date, the base, the full commit IDs of the base point, the fixed point
   and the head, and the size.
2. **Reviewers:** a table with each one, whether it ran (or why not), findings kept and findings refuted. If `codex` ran,
   add its model if the user chose one, and the user's answer if they were asked about privacy. If both `review`
   and `security` ran, say that they shared a session.
3. **Baseline:** the command and its result, or why it did not run.
4. **Release:** one line for each published component the change touches: the bump declared, the bump needed and why, and
   the bump needed if every fix is made. A missing or too low bump is a Major; a too high one is a Minor. If the repo
   records no releases, say "not versioned". Under `--since`, this still covers the whole change.
5. **Findings,** Blockers first, numbered `F1`, `F2` and so on.
6. **Mutation:** how many lines were tried, noticed, not noticed and not checked, or why it did not run. Each change that
   no test noticed is also in a finding.
7. **Already there:** problems this change neither caused nor touched, numbered `O1`, `O2` and so on, each with the
   evidence that it fails at the base point too. They do not count toward the release lines.
8. **Outside the new commits,** under `--since` only: each in full, so the next round can still use it.
9. **Spec:** acceptance criteria that are not met, or that nothing covers.
10. **Refuted:** one line each, with the reason.
11. **Earlier rounds:** every finding from every earlier round, with its place and its status now: fixed, open, came back,
    refuted or declined, with the reason for the last two. Label each with the round that first raised it, such as
    `R1-F4`, and keep that label from then on. One that is open or came back is also listed in full among the findings,
    under that label.
12. **Not reviewed:** what was left out, and why.

## Each finding

- Its number, severity, whether it is confirmed or likely, and its file and line.
- **What is wrong,** in a sentence.
- **Failure scenario:** the input or state, and the wrong outcome.
- **Fix,** and the test that would prove it.
- **Effect on the public API:** _none_; _additive_, when it adds something without changing what exists; or _breaking_,
  naming what breaks and who would notice.
- **Version:** the bump the fix needs under the repo's own rules, or none.
- **Found by:** the reviewers that raised it.

A Nit takes one line.

**Print every finding in the conversation,** not only in the file. No "top five", no several findings folded into one
bullet, no "see the file for the rest".

## The notes file

Save the whole report as `<key>-report-<round>.md` in the notes folder from step 3. `<key>` is `pr-<number>`, or
`branch-<name>` with each slash turned into a dash. The first round is 1, and each later one adds 1 to the highest
found. If a branch had a round before its pull request was opened, look under both keys and carry on counting.

Never overwrite an earlier report. Before writing inside the repo, check with `git check-ignore` that git ignores the
file, so a review can never be committed by accident.
