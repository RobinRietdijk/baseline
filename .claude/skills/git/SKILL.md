---
name: git
description: How this repo uses issues, branches, commits, pull requests, merges and version tags. Use before creating or editing an issue, creating a branch, committing, pushing, opening or updating a pull request, merging, or tagging a version.
---

# Git in this repo

The owner reviews every pull request, so keep each one small enough to read in one sitting. Split larger work into a stack.

## Names

Everything carries the code `GH-<issue number>`, such as `GH-43` for issue #43.

- **Issue title:** `GH-43: <title>`. The number is only known after the issue is created, so add the code right after that.
- **Branch:** `feature/GH-43-short-name`, or `bugfix/GH-43-short-name` for a defect.
  Git refuses spaces and colons in branch names.
- **Commit:** `GH-43: <message>`. The message says what the commit does, in a few words.
- **Pull request title:** the same form as a commit.

Never name the owner or anyone else in files, commits, issues or pull requests. Write "the owner" where it matters.

No issue for the work yet? Create one first. A tiny fix that explains itself needs none, also in code: leave the code out, as in `<message>` and
`bugfix/short-name`. The owner decides what is tiny. Without their word, Claude only leaves out the issue for a trivial change (see Merge).
The pull requests of Renovate have no issue either.

This is an agreement: nothing checks or blocks a name. So look at the names yourself before pushing.

## Branch and commit

- Start from the latest `main`. Never commit or push to `main` directly: every change goes through a pull request. [A hook](../../../cicd/hooks/README.md)
  stops a push there. Never go around it, such as with `--no-verify`.
- One logical change per commit, because every commit stays in the history.
- When a generated file belongs in the repo, commit it together with the source or script that makes it, so the two never disagree.
- In the commit body, say why, with the measurement or test behind the change when there is one.

## Issue

<!-- github:start -->
There are four types. Each has a template in `.github/ISSUE_TEMPLATE/`:
<!-- github:end -->
<!-- gitlab:start
There are four types. Each has a template in `.gitlab/issue_templates/`:
gitlab:end -->

| Type | When | Template |
|---|---|---|
| Defect | something in the product is wrong or doesn't meet a spec | `defect.md` |
| Change | the product must do something new, or do something in another way | `change.md` |
| Task | work that doesn't change what the product does, such as research or maintenance | `task.md` |
| Epic | a large goal that needs more than one issue | `epic.md` |

- An epic has no branch or pull request of its own. Its work is in the issues that it lists. Each of those starts with `Part of #<number of the epic>`.
  Tick an issue in the epic when it is closed, and close the epic when its goal is reached.
<!-- github:start -->
- GitHub only fills in a template on its website. When you make the issue with a command, take the text from the file, without the part between
  the lines with `---`.
<!-- github:end -->
<!-- gitlab:start
- An epic is a normal issue here, not the epic of GitLab itself, which isn't free.
- GitLab only fills in a template on its website. When you use a command, write the text in a file with the headings of the template:
  - Make the issue: `glab issue create --title "<title>" --description-file <file> --yes`
  - Add the code: `glab issue update 43 --title "GH-43: <title>"`
  - Replace the description: `glab issue update 43 --description-file <file>`
gitlab:end -->
- The issue of the setup of a project is a task with its own list.

## Pull request

- Before opening or updating it, use the docs skill to bring the documents up to date.
<!-- github:start -->
- Use the headings of `.github/pull_request_template.md` for the description. GitHub only fills them in on its website, so read the file when
  you use a command. Each heading says what belongs there. Leave out a heading that has nothing to say, and the comments.
<!-- github:end -->
<!-- gitlab:start
- Use the headings of `.gitlab/merge_request_templates/Default.md` for the description. GitLab only fills them in on its website, so read the file when
  you use a command. Each heading says what belongs there. Leave out a heading that has nothing to say, and the comments.
- Push the branch, write the description in a file, and open it with
  `glab mr create --source-branch <branch> --target-branch main --title "<title>" --description-file <file> --yes`.
  In a stack, the target is the branch below it. Change the description later with `glab mr update <number> --description-file <file>`.
- A number with `!` is a pull request, such as `!12`, and one with `#` is an issue. They are counted separately.
- There is no pipeline, so run all checks in `cicd/README.md` yourself, and put the output under "What was tested".
gitlab:end -->
- The reviewer checks the change against the goal, and knows only the pull request, the issue and the files of the repo. So leave
  nothing out that is only known from a conversation.
<!-- github:start -->
- GitHub links `GH-43` to the issue, but does not close it. Write `Closes #43` when the issue is finished, `Part of #43` when it is not.
<!-- github:end -->
<!-- gitlab:start
- GitLab links `GH-43` to the issue, but does not close it. Write `Closes #43` when the issue is finished, `Part of #43` when it is not.
gitlab:end -->
- Keep the issue in step with the pull request. Each time you open the pull request or push to it, edit the issue's
  description: link the pull request, tick the to-dos that are done, and add new findings, decisions or remaining work.
- End the description with `Roadmap: updated` or `Roadmap: no change`, so the owner sees it was checked.
- Reviews by Claude: the `claude-reviews` skill says when to ask for one and how to handle it.

## Stacks

When work builds on a pull request that isn't merged yet, or is too large to read in one sitting, split it into a stack: a series of pull
requests that are shown and merged in order. Each one is a complete step that the owner can review on its own.

- Start each branch from the one below it, and give each pull request the branch below it as its base. Only the lowest one has `main`.
<!-- github:start -->
- Link them as a stack, with the numbers from the lowest to the highest:
  `gh api repos/OWNER/REPOSITORY/stacks -F 'pull_requests[]=12' -F 'pull_requests[]=13'`.
  Add a later one on top with `gh api repos/OWNER/REPOSITORY/stacks/<stack number>/add -F 'pull_requests[]=14'`.
<!-- github:end -->
<!-- gitlab:start
- GitLab shows them as a stack by itself, as long as one person made them all.
gitlab:end -->
- Start each description with its place, such as `Part 2 of 3`, and tell the owner the order to review in.
- Fix a point in the pull request it belongs to, not in one above it. Then rebase every branch above it, and push them with
  `git push --force-with-lease`. A stack can only be merged when every branch starts from the end of the one below it.
<!-- github:start -->
- The owner merges from the lowest up, or several at once from the highest one that is ready. GitHub then rebases the next one onto `main`. Get its
  new commits before continuing: `git fetch`, then `git reset --hard origin/<branch>`, with no work of your own left on it.
- When `main` moves ahead, use *Rebase stack* on the pull request, or rebase and push the branches yourself.
<!-- github:end -->
<!-- gitlab:start
- The owner merges from the lowest up, and lets GitLab delete the branch as a part of each merge. Only then does the next one get `main` as its target
  by itself. When a branch was deleted later, change the target with `glab mr update <number> --target-branch main`.
- After a merge, or when `main` moves ahead, rebase the branches that are left yourself, and push them.
gitlab:end -->

## Large files

Git LFS keeps large and binary files out of the normal history. The types are in `.gitattributes`, so `git add` does it by itself.

- Git LFS must be installed: `git lfs version`. Run `git lfs install --local` once in every clone, before adding a file.
- Before adding a new type of binary file, or a file of more than 5 MB, run `git lfs track "*.<type>"`, and commit `.gitattributes` with it. Types are
  sensitive to capitals: rename `PHOTO.JPG` to `photo.jpg`.
- Text that people compare, such as code, SVG and CSV, stays in Git.
<!-- github:start -->
- Before committing, `git lfs status` shows which files go to LFS. `git lfs fsck --pointers` finds files that should have gone there. The pipeline
  checks both the types and the size.
<!-- github:end -->
<!-- gitlab:start
- Before committing, `git lfs status` shows which files go to LFS. `git lfs fsck --pointers` finds files that should have gone there.
gitlab:end -->
- A file with only a few lines that start with `version https://git-lfs` isn't damaged, but not downloaded yet: run `git lfs pull`.
- A file that is already in the history without LFS stays there. Moving it rewrites the history, so ask the owner first.

## Merge

- The owner merges. Claude may merge its own pull request only when it is trivial.
- **Trivial** means it only fixes spelling, wording, formatting or broken links in documentation, and changes no number,
  name, instruction or decision. A spec, code, a generated file or a skill is never trivial.
  When in doubt, it is not trivial.
<!-- github:start -->
- Use "Create a merge commit". Never merge with squash or rebase, so every small commit is kept as it was made and each pull request
  shows up as one group in the history.
<!-- github:end -->
<!-- gitlab:start
- Use a merge commit. Never merge with squash or rebase, so every small commit is kept as it was made and each pull request
  shows up as one group in the history.
gitlab:end -->
- Before merging, bring the branch up to date with `main` (a stack with a rebase, see Stacks) and resolve every review conversation.
- If a rule of the repo blocks a merge or push, stop and tell the owner what blocks it. Never work around it.
- Delete the branch after the merge, unless that already happened.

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
<!-- github:start -->
- `spec-latest` is not a version. GitHub moves it to the newest `main` after every merge. Never move it by hand.
<!-- github:end -->

## Never without the owner's explicit OK

- Force-push, except to rebase the branches of your own open stack. Never rewrite history that is already on `main`.
- Delete unmerged work, or move or delete a tag.
