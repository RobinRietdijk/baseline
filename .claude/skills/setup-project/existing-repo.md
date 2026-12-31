# Add the baseline to an existing repo

The result is the same as after `/setup-project`, but everything that the repo already has stays. You read this page from a copy of the baseline, and
work in the repo of the owner. In this page, `<copy>` is the folder of that copy.

Do the steps in order. Where a step below names one of the setup, follow it in [`SKILL.md`](SKILL.md), with the commands on the page for GitHub or
GitLab that it names. **Never add `cicd/setup/` or the skill `setup-project` to the repo of the owner:** use them from the copy, such as
`<copy>/cicd/setup/ruleset.json`. Until the files are added in step 3, read the other skills there too.

## 1. Check the start

First do "Continue after an interruption" and "Check the start" of the setup. In this case, the title of the issue ends with `Add the baseline`. These
points are different in a repo that already exists:

- **`.baseline.json` is there, and no issue is open:** the repo already has the baseline. Use its skill `update-from-baseline`, and stop here.
- **The default branch has another name**, such as `master`: everything in the baseline expects `main`. Ask the owner to rename it, because other
  people must then update their clones: `gh api -X POST repos/REPO/branches/master/rename -f new_name=main` on GitHub. On GitLab, make `main` from it
  and choose that as the default branch under *Settings*, *Repository*. First look for the old name in workflows, scripts and links, and tell the
  owner what must change with it, also in other services: a workflow with `branches: [master]` stops without an error.
  When the repo already has another branch `main`, ask the owner which of the two the work goes to, before anything is renamed.
- **In a cloud session**, `cicd/` isn't in the repo yet. Run the two commands with `pnpm -C <copy>/cicd` instead.
- **A repo on GitLab has a `.gitlab-ci.yml` of its own:** that isn't the pipeline of the baseline. Don't skip "The pipeline" in
  [`gitlab.md`](gitlab.md) because of it: the pipeline of the baseline must be added to it, and its own jobs stay. Leave *Pipelines must succeed* as
  it is.

## 2. Understand what is there

Look at the repo before asking anything: the README and other documents, the main parts, the tests, the checks that run by themselves, the open issues
and the newest commits. Then do steps 2 and 3 of the setup, with these differences:

- Start with what you found, and only ask what the repo doesn't tell.
- Keep apart what the product does now, and what the finished product must do. The owner decides whether something that you found is wanted, a mistake
  or no longer needed.
- Find what the repo already has for the same purpose as a part of the baseline, also under another name, such as a `docs/` folder, a
  `CONTRIBUTING.md`, templates for issues, instructions for Claude or a tool that proposes updates. Ask for each whether it stays, moves into the part
  of the baseline, or replaces it.

**Don't continue before the owner says that the understanding is correct.**

## 3. Add the files

1. Propose the names in the table of step 4 of the setup, and ask about the logo, the reviews and the parts. A repo that has a logo or a license keeps it.
   The license of the baseline only comes in as `cicd/LICENSE-baseline`, for the files that are added.
2. Make the issue `Add the baseline` and its branch, as step 4 of the setup says. The to-dos are the steps on this page, and the text says how to
   start again: with the sentence in the README of the baseline. When the repo doesn't use codes such as `GH-43` yet, tell the owner that new work
   gets them from now on. Old issues and commits stay as they are.
3. Run this in the main folder of the repo. It only adds files that aren't there, and lists what needs attention:

   ```bash
   node <copy>/cicd/setup/add-to-repo.ts --code SHOP --name "Web shop" --repository my-account/web-shop --host github
   ```

4. Fix what `.gitignore` leaves out. When a line of the project also hides a file of the baseline, add an exception for it at the end, such as
   `!/documents/`.
5. Write every file that the script didn't change in the issue, as a to-do of its own. Then commit and push the added files. Leave out a new
   `.gitattributes` until the owner has decided in point 8, and make it a to-do too. The versions of the baseline are only in the copy, so an
   interruption can lose them. A new copy shows them again with `node <copy>/cicd/setup/list-different.ts`. It must be complete, so don't clone it
   with `--depth`. The new `.gitattributes` isn't in that list, but `git -C <copy> show <commit>:.gitattributes` shows it, with the commit in
   `.baseline.json`.
6. Let the tools of the project skip `cicd/`, such as its linter, its tests and its workspaces: a pattern such as `**/*.test.ts` also finds the tests
   of the baseline. The scripts there have packages and commands of their own, so the project keeps its own package manager.
7. Combine every file in the to-dos with the version of the baseline, and tick it. The text and the choices of the project win:

   | File | How |
   |---|---|
   | `README.md` | Keep it. Add "Where to find what" and the new folders of the layout |
   | `CLAUDE.md` and `.claude/` | Keep all instructions of the project. Tell the owner about every rule that contradicts one of the baseline, and let them choose |
   | `.gitignore` | Add the lines that are missing |
   | `.gitattributes` | Add the lines that are missing. See the next step for the types in Git LFS |
   | A folder with other capitals, such as `Documents` | Everything in the baseline expects small letters. Ask the owner to rename it, and then add the files of the baseline to it |
   | Another file | Show the owner both, and propose what to keep |

8. Decide about the large files. `git lfs ls-files` and `git ls-files` show which files of the types in `.gitattributes` aren't in Git LFS yet. Ask
   the owner, because everybody who uses the repo then needs Git LFS:
   - **First look what reads these files:** workflows, Dockerfiles and services such as the one that hosts the product. Without a change, they can get
     a small text file instead of the image, and publish it without an error. On GitHub, a checkout needs `lfs: true`, and Pages straight from a
     branch doesn't support Git LFS. Tell the owner what must change, and propose to keep the files in Git when a service can't use Git LFS.
   - **They go to Git LFS:** `git lfs install --local`, and then `git add --renormalize .`, moves their current version. Without the first command,
     nothing moves and there is no error. The history stays as it is, so the repo doesn't get smaller. Never rewrite the history for this without a
     separate yes of the owner.
   - **They stay in Git:** remove their types from `.gitattributes`.

   The check *Large files* also refuses every file of more than 5 MB that isn't in Git LFS, of any type. One such file blocks every pull request, so
   look for them now: `git ls-tree -r --long HEAD | awk '$4 > 5000000'`. Let the owner choose for each file:
   - **Git LFS:** add its type to `.gitattributes`, and do the steps above.
   - **A place outside the repo**, such as a release or a shared folder. Change what uses the file with it.
   - **An exception by name**, when the file must stay in Git. Add its path to the same `awk` command in the check, such as
     `awk '$4 > 5000000 && !/\tmedia\/intro\.raw$/'`, with the reason in a comment. The check is in `pipeline-validate.yml` on GitHub, and in
     `cicd/README.md` on GitLab.
9. Fit the existing checks in. A workflow of the project keeps running next to the pipeline, but only `Validate / Result` can block a merge. Propose
   to move them to `pipeline-validate.yml`: a small check as a step of the job `result`, and a large one as a job of its own in the
   `needs` of that job. Without a pipeline, name the checks in `cicd/README.md`. On GitHub, the pipeline also moves the
   tag `spec-latest` to newer commits. When the project makes its version with `git describe --tags`, limit that to its own tags, such as with
   `--match 'v*'`.
10. Remove the parts that the owner doesn't need, as step 4 of the setup says. Write the goal and the logo with it too, but keep what the README
   already says.
11. Run `pnpm -C cicd install`, `pnpm -C cicd test`, `pnpm -C cicd check-specs`, `pnpm -C cicd build-spec`, `git lfs fsck --pointers HEAD` and all
    checks of the project itself. They must all pass. `git diff --stat --diff-filter=a main` must only show existing files that you changed on
    purpose.

Open a pull request with only this. The example specs are still in it, and on GitHub the merge publishes them until the next pull request: say so in
the description. List every existing file that changed, and why.

## 4. Write the specs from what is there

Do step 5 of the setup, in a pull request of its own on top of the first one. Large topics get one each. These points are different:

- Derive the proposals from what the product does and from its documents. Name the file or the page where you found each one, so that the owner can
  check it.
- A spec says what the product must do, not how the code does it now. When you can't see whether a behaviour is on purpose, ask.
- When the product doesn't meet a spec yet, write the spec as it must be, and make an issue for the difference.
- Agree with the owner how the tests name the specs, as the `specs` skill says. Mark the existing tests that prove a spec. Only a spec with that proof
  gets the status *Active*. All others are *New*.
- Move the parts of old documents that are now specs, so that nothing is said in two places.

## 5. Finish

1. After the first pull request is merged, do step 6 of the setup. Not earlier: the rules need a check that `main` doesn't have before that, and would
   block every other pull request. Pull requests that were already open need the newest `main` before they can be merged.

   First look at the existing rules and settings of the repo, and tell the owner which ones the new rules replace, repeat or contradict. The rules
   only allow merge commits. On GitHub, no pull request can be merged when these are turned off, or when another rule asks for a linear history or a
   merge queue. Look with `gh api repos/REPO --jq .allow_merge_commit`, and turn them on after the owner agrees:
   `gh api -X PATCH repos/REPO -F allow_merge_commit=true`.

   Then look for workflows, scripts and bots that push to `main` themselves, such as `git push`, `semantic-release` or an action that commits the
   version or generated files. The new rules refuse that, and a release then fails. Show each one to the owner, who chooses: it opens a pull request
   instead, it gets an exception in the rules, or the rules wait.

   The setup also turns on that finished branches are deleted after a merge. When the repo has a branch that must stay, such as `develop`, protect it
   first with a rule against deletion, or leave this off.
2. Do the points of step 7 of the setup, except for deleting the setup: it was never in the repo. The search for placeholders there can also find
   words of the project itself, such as the variable `PROJECT_NAME` of CMake. Leave those as they are: only a file that came from the baseline must have
   none.
3. Delete the copy: `rm -rf <copy>`.
