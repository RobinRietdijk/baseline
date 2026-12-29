# The hook that protects main

Every change goes to `main` through a pull request. The ruleset of the repo enforces that, but GitHub refuses a ruleset for a private repo on a free
account. This hook stops Claude from pushing to `main` in every repo, also without a ruleset.

Claude Code starts `protect-main.ts` before every command, as [`.claude/settings.json`](../../.claude/settings.json) says. The hook stops a command with a
`git push` that goes to `main`, and Claude reads why. It knows:

- `main` by its name in every usual form, such as `git push origin main`, `HEAD:main` and `--delete main`
- a push of every branch, such as `--all` and `--mirror`
- a push without a branch, when git would send it to `main`
- a push of only tags, which is allowed
- a push behind other commands, such as `git checkout main && git push`

## What it doesn't stop

It is a safety net against mistakes, not a lock. The ruleset is the only real lock. The hook doesn't stop:

- a push by a person, or by any program other than Claude Code
- a push inside a script, an alias or a variable, such as `git push origin $BRANCH`
- a change of `main` without `git push`, such as through the API or the website of the host, or a merge of a pull request
- anything in a folder that isn't trusted in Claude Code, or when Node.js can't start. Claude Code then runs the command without the hook

`push-to-main.test.ts` has all forms that were tried.

A `pre-push` hook of git itself would also see a push inside a script. It isn't used, because Claude would then no longer run the other hooks of the repo, such
as those of Git LFS. Without those, large files stay behind when Claude pushes.
