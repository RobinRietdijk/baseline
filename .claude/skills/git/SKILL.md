---
name: git
description: How this repo uses branches, commits, pull requests, merges and version tags. Use before creating a branch, committing, pushing, opening or updating a pull request, merging, or tagging a version.
---

# Git in this repo

The owner reviews every pull request, so keep each one small enough to read in one sitting.

## Names

Everything carries the code `GH-<issue number>`, such as `GH-43` for issue #43.

- **Issue title:** `GH-43: <title>`. The number is only known after the issue is created, so add the code right after that.
- **Branch:** `feature/GH-43-short-name`, or `bugfix/GH-43-short-name` when it repairs something that is wrong.
  Git refuses spaces and colons in branch names.
- **Commit:** `GH-43: <message>`. The message says what the commit does, in a few words.
- **Pull request title:** the same form as a commit.

Never name the owner or anyone else in files, commits, issues or pull requests. Write "the owner" where it matters.

No issue for the work yet? Create one first. A trivial change (see Merge) needs none: leave the code out, as in `<message>` and
`feature/short-name`.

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

## Merge

- The owner merges. Claude may merge its own pull request only when it is trivial.
- **Trivial** means it only fixes spelling, wording, formatting or broken links in documentation, and changes no number,
  name, instruction or decision. A spec, code, a generated file or a skill is never trivial.
  When in doubt, it is not trivial.
- Use "Create a merge commit". Never squash or rebase, so every small commit is kept as it was made and each pull request
  shows up as one group in the history.
- Before merging, bring the branch up to date with `main` and resolve every review conversation.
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

- Force-push, or rewrite history that is already on `main`.
- Delete unmerged work, or move or delete a tag.
