---
name: git
description: How this repo uses branches, commits, pull requests, merges and version tags. Use before creating a branch, committing, pushing, opening or updating a pull request, merging, or tagging a version.
---

# Git in this repo

The owner reviews every pull request, so keep each one small enough to read in one sitting. Split larger work into a stack.

## Names

Everything carries the code `GH-<issue number>`, such as `GH-43` for issue #43.

- **Issue title:** `GH-43: <title>`. The number is only known after the issue is created, so add the code right after that.
- **Branch:** `feature/GH-43-short-name`, or `bugfix/GH-43-short-name` when it repairs something that is wrong.
  Git refuses spaces and colons in branch names.
- **Commit:** `GH-43: <message>`. The message says what the commit does, in a few words.
- **Pull request title:** the same form as a commit.

Never name the owner or anyone else in files, commits, issues or pull requests. Write "the owner" where it matters.

No issue for the work yet? Create one first. A trivial change (see Merge) needs none: leave the code out everywhere, as in `<message>` and
`feature/short-name`.

The job *Names* checks this on every pull request. Without a code, it only accepts changes of documentation. Before opening a pull request, run
`node cicd/git-names/check.ts --title "<title>"`, with `--base <branch below it>` in a stack. When a name is wrong:

- **Title:** edit it. The check then runs again by itself.
- **Commit:** correct the message with `git commit --amend` or a rebase, and push with `git push --force-with-lease`.
  In a stack, rebase the branches above it too (see Stacks).
- **Branch:** before the pull request, rename it with `git branch -m`. GitHub can't rename the branch of an open pull request without closing it,
  so push the work to a new branch, open a new pull request that links to the old one, and close that.
- **Impossible to correct**, such as the branch of a tool that chooses its own names: write a line in the description that starts with
  `Names not checked:` and gives the reason. The check then accepts all names, so correct the others first. Tell the owner.

Update pull requests by Dependabot keep the names that it gives them, and have no issue.

## Branch and commit

- Start from the latest `main`. Never commit or push to `main` directly: every change goes through a pull request.
- One logical change per commit, because every commit stays in the history.
- When a generated file belongs in the repo, commit it together with the source or script that makes it, so the two never disagree.
- In the commit body, say why, with the measurement or test behind the change when there is one.

## Pull request

- Before opening or updating it, use the docs skill to bring the documents up to date.
- Start the description with the goal: what must be true after the merge, and which limits apply. The reviewer checks the change
  against it, and knows only the pull request, the issue and the files of the repo. So leave nothing out that is only known from a conversation.
- Say what is not done yet or was solved in another way than the issue asks, and why.
- GitHub links `GH-43` to the issue, but does not close it. Write `Closes #43` when the issue is finished, `Part of #43` when it is not.
- Keep the issue in step with the pull request. Each time you open the pull request or push to it, edit the issue's
  description: link the pull request, tick the to-dos that are done, and add new findings, decisions or remaining work.
- End the description with `Roadmap: updated` or `Roadmap: no change`, so the owner sees it was checked.
- Say what changed, why, and what you ran, with the output.
- Say what was not tested, and what somebody must do by hand after the merge, such as install, print or order something again.
- Reviews by Claude: the `claude-reviews` skill says when to ask for one and how to handle it.

## Stacks

When work builds on a pull request that isn't merged yet, or is too large to read in one sitting, split it into a stack: a series of pull
requests that GitHub shows, checks and merges in order. Each one is a complete step that the owner can review on its own.

- Start each branch from the one below it, and give each pull request the branch below it as its base. Only the lowest one has `main`.
- Link them as a stack, with the numbers from the lowest to the highest:
  `gh api repos/OWNER/REPOSITORY/stacks -F 'pull_requests[]=12' -F 'pull_requests[]=13'`.
  Add a later one on top with `gh api repos/OWNER/REPOSITORY/stacks/<stack number>/add -F 'pull_requests[]=14'`.
- Start each description with its place, such as `Part 2 of 3`, and tell the owner the order to review in.
- Fix a point in the pull request it belongs to, not in one above it. Then rebase every branch above it, and push them with
  `git push --force-with-lease`. A stack can only be merged when every branch starts from the end of the one below it.
- The owner merges from the lowest up, or several at once from the highest one that is ready. GitHub then rebases the next one onto `main`. Get its
  new commits before continuing: `git fetch`, then `git reset --hard origin/<branch>`, with no work of your own left on it.
- When `main` moves ahead, use *Rebase stack* on the pull request, or rebase and push the branches yourself.

## Large files

Git LFS keeps large and binary files out of the normal history. The types are in `.gitattributes`, so `git add` does it by itself.

- Git LFS must be installed: `git lfs version`. Run `git lfs install --local` once in every clone, before adding a file.
- Before adding a new type of binary file, or a file of more than 5 MB, run `git lfs track "*.<type>"`, and commit `.gitattributes` with it. Types are
  sensitive to capitals: rename `PHOTO.JPG` to `photo.jpg`.
- Text that people compare, such as code, SVG and CSV, stays in Git.
- Before committing, `git lfs status` shows which files go to LFS. `git lfs fsck --pointers` finds files that should have gone there. The pipeline
  checks both the types and the size.
- A file with only a few lines that start with `version https://git-lfs` isn't damaged, but not downloaded yet: run `git lfs pull`.
- A file that is already in the history without LFS stays there. Moving it rewrites the history, so ask the owner first.

## Merge

- The owner merges. Claude may merge its own pull request only when it is trivial.
- **Trivial** means it only fixes spelling, wording, formatting or broken links in documentation, and changes no number,
  name, instruction or decision. A spec, code, a generated file or a skill is never trivial.
  When in doubt, it is not trivial.
- Use "Create a merge commit". Never merge with squash or rebase, so every small commit is kept as it was made and each pull request
  shows up as one group in the history.
- Before merging, bring the branch up to date with `main` (a stack with a rebase, see Stacks) and resolve every review conversation.
- If the ruleset blocks a merge or push, stop and tell the owner what blocks it. Never work around it.
- Delete the branch after the merge.

## Version tags

- Tag only a version that is really used or delivered. Most merges get no tag.
- Suggest the tag to the owner. After they agree, tag the commit on `main`, not the one on the branch.
- The version is `v<major>.<minor>.<patch>`, such as `v1.2.0`.
  - **major:** no longer works with what was made from the version before.
  - **minor:** new or changed function that still works with it.
  - **patch:** small correction.
- When the repo has several products or parts that are delivered separately, each has its own version, `<part>-v<major>.<minor>.<patch>`, such as
  `app-v1.2.0`.
- Use an annotated tag that says what was made from it, and add the version to `documents/project/history.md`.
- `spec-latest` is not a version. GitHub moves it to the newest `main` after every merge. Never move it by hand.

## Never without the owner's explicit OK

- Force-push, except to rebase the branches of your own open stack, or to correct the commits of your own open pull request. Never rewrite history that is already on `main`.
- Delete unmerged work, or move or delete a tag.
