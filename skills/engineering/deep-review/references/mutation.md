# The `mutation` check

Reading a test does not prove that it would notice a mistake. This changes one important line at a time, runs the tests,
and reports every change that no test notices.

It needs a test command from step 3, a baseline that passed, and permission to run the change's code (step 4). Without
one of these, skip it and give the reason in the report.

## Choose the lines

Take only lines that the change adds or edits, outside the tests, that decide what the program does:

| Kind of line             | A change to try                              |
| ------------------------ | -------------------------------------------- |
| A comparison             | `>=` becomes `>`                             |
| A combined condition     | drop one side                                |
| A guard or early return  | remove it                                    |
| A fallback or default    | remove it, or always use it                  |
| Error handling           | remove the handler, the retry or the timeout |
| A lock, limit or cleanup | remove it, or use the weaker form            |

Start with the untested lines from the `tests` reviewer, then follow the order of the diff. If the same line was copied
to several places, each copy counts. Stop at the size's limit, and say how many lines were left out.

Before starting, estimate the total from how long the narrowest test command takes. If it is more than half an hour,
tell the user and offer a lower limit.

## Try each one

Work in the review worktree, one line at a time:

1. Make the change.
2. Run the narrowest test command that covers the file, with a time limit well above its normal duration.
3. Record the result:
   - **noticed:** a test failed because of it;
   - **not noticed:** every test passed;
   - **not checked:** it did not build, ran out of time, or needs something that is not running. Say which.
4. Restore the file with `git checkout -- <file>`, and check that `git status --porcelain` is empty before the next one.

If the narrow command passes but a wider suite also covers the line, run that before recording "not noticed".

## Judge the ones no test noticed

Each becomes a confirmed finding from `mutation`. When one missing test file explains several, make them one finding that
lists every change, with its line and what would go wrong. Its failure scenario is the change itself: "`count >= limit`
became `count > limit` in `rate_limiter`, line 42, and all the tests still passed, so one request too many would get
through."

- **Major** normally: new behavior without a test.
- **Minor** when nothing can reach the line yet.
- **Refuted** when the change cannot alter behavior at all. Say why.
