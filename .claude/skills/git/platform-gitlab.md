# The platform of this repo: GitLab

The skills don't depend on a platform. Everything that is only true for GitLab is on this page. When the repo moves to another platform, the skills
stay the same, but this page needs another version. The baseline has this page for more than one platform.

The code of an issue starts with `GL` because GitLab makes a link of `GL-43` by itself. A number with `!` is a merge request, such as `!12`, and one with
`#` is an issue. They are counted separately.

## Issues

- The templates are in `.gitlab/issue_templates/`.
- An epic is a normal issue here, not the epic of GitLab itself, which isn't free.
- GitLab only fills in a template on its website. When you use a command, write the text in a file with the headings of the template:
  - Make the issue: `glab issue create --title "<title>" --description-file <file> --yes`
  - Add the code: `glab issue update 43 --title "GL-43: <title>"`
  - Replace the description: `glab issue update 43 --description-file <file>`

## Merge requests

- The template is `.gitlab/merge_request_templates/Default.md`. GitLab only fills it in on its website, so read the file when you use a command.
- Push the branch, write the description in a file, and open it with
  `glab mr create --source-branch <branch> --target-branch main --title "<title>" --description-file <file> --yes`.
  In a stack, the target is the branch below it. Change the description later with `glab mr update <number> --description-file <file>`.
- GitLab links `GL-43` to the issue, but does not close it. `Closes #43` does, after the merge.

## Stacks

- GitLab shows the merge requests as a stack by itself, as long as one person made them all.
- The owner lets GitLab delete the branch as a part of each merge. Only then does the next one get `main` as its target by itself. When a branch was
  deleted later, change the target with `glab mr update <number> --target-branch main`.
- After a merge, or when `main` moves ahead, rebase the branches that are left yourself, and push them.

## Merge

The settings of the repo already choose a merge commit.

## Checks

There is no pipeline, so nothing runs the checks automatically. Run all checks in [`cicd/README.md`](../../../cicd/README.md) before opening or updating a
merge request, and put the output under "What was tested".

## The spec document

Nothing builds or publishes the web page and the PDF automatically. Build them yourself before opening a merge request that changes the specs, and give the
owner the files when they ask.
