# The setup of a project on GitLab

This works for gitlab.com and for a GitLab of a company or school. GitLab has other words: a pull request is a merge request, and the code `GH-1` is
`GL-1`. `fill-names.ts` changes them in all files, except in the pages of the setup itself.

The commands need [`glab`](https://docs.gitlab.com/cli/), the program of GitLab. It finds the address of the repo by itself, so leave `:fullpath` as it is.

## The pipeline

The baseline only has a pipeline for GitHub. The first project on GitLab makes one for GitLab, and brings it back to the baseline, so that every later project
starts with it. Step 5 under "Set up the repo" says how. If `.gitlab-ci.yml` is already in the main folder, skip the rest of this chapter and that step.

Tell the owner before step 2 that Claude makes the pipeline right after the setup, and what the project misses until then. Continue when the owner agrees:

- **Checks:** Claude runs the checks itself, and puts the output in the merge request. GitLab doesn't stop a merge when one fails.
- **The spec document:** the PDF and the web page are only made on somebody's own computer, and aren't published.
- **Reviews by Claude:** the owner asks Claude for one, instead of starting it on the website. It runs on the owner's computer.
- **Updates of versions:** the free app of Renovate only works with a paid plan of GitLab. Without one, the owner runs Renovate, or asks Claude to look for new
  versions.

## Find the setup issue

`glab api --paginate 'projects/:fullpath/issues?state=opened&per_page=100' --jq '.[] | "\(.iid) \(.title)"'`

## Check the access

`glab api projects/:fullpath --jq '{visibility, issues_access_level, lfs_enabled, permissions}'` must show:

- an `access_level` of 40 or higher for `project_access` or `group_access`. That is a Maintainer or Owner, who can change the settings in step 6.
- `issues_access_level` that isn't `disabled`, and `true` for `lfs_enabled`.

If not, stop, and help the owner to sign in with `glab auth login`, to get another role, or to turn these on under *Settings*, *General*, *Visibility, project
features, permissions*. The repo is private when `visibility` is `private`.

## Before the names are filled in

The `git` skill is still the one for GitHub until `fill-names.ts` has run. So make the issue and the branch with these commands instead:

```bash
glab issue create --title "Set up the project" --description-file <file> --yes
glab issue update 1 --title "GL-1: Set up the project"
git switch -c feature/GL-1-set-up-project
```

Use the number that the first command shows. After `fill-names.ts`, read the `git` skill again, because it has changed.

## The text of a license

`glab api templates/licenses` lists the common ones, and `glab api templates/licenses/mit --jq .content` shows the text of one. For another license, such as one
of Creative Commons, use the official text in the list of SPDX, with the name of the license there:
`curl -fsS https://raw.githubusercontent.com/spdx/license-list-data/main/text/CC-BY-4.0.txt`

## Set up the repo

1. **Rules for `main`:** nobody can push to it. A change needs a merge request with resolved conversations, and is merged with a merge commit. GitLab
   already protects `main` in a new project, but lets maintainers push to it. So the first command removes that rule, and the second makes the right one:

   ```bash
   glab api --method DELETE projects/:fullpath/protected_branches/main
   glab api --method POST projects/:fullpath/protected_branches -f name=main -F push_access_level=0 -F merge_access_level=40
   ```

   Nothing protects `main` until the second one has worked. When the first one says that it is not found, `main` had no protection: go on with the second one.
   By hand: *Settings*, *Repository*, *Branch rules*. Choose *View details* of `main`, or, when `main` isn't in the list any more, *Add branch rule* for the
   branch `main`. Set *Allowed to push and merge* to *No one*, and *Allowed to merge* to *Maintainers*.
2. **Merges and finished branches:** a merge commit without squash, only after all conversations are resolved. GitLab deletes the branch after the merge:

   ```bash
   glab api --method PUT projects/:fullpath -f merge_method=merge -f squash_option=never \
     -F only_allow_merge_if_all_discussions_are_resolved=true -F remove_source_branch_after_merge=true
   ```

   By hand: *Settings*, *Merge requests*. Leave *Pipelines must succeed* off until there is a pipeline: without one, it blocks every merge.
3. Look at the result, because GitLab ignores a setting that it doesn't know:

   ```bash
   glab api projects/:fullpath/protected_branches/main --jq '{push_access_levels, merge_access_levels}'
   glab api projects/:fullpath --jq '{merge_method, squash_option, only_allow_merge_if_all_discussions_are_resolved, remove_source_branch_after_merge}'
   ```
4. **Updates of versions:** the owner decides whether to use Renovate. Explain the choices under "Set up" in
   [`cicd/README.md`](../../../cicd/README.md#update-the-versions), and follow the chosen one. Without Renovate, nothing proposes updates.
5. **The pipeline:** make the issue "Make the pipeline for GitLab" from the text below, after the names are filled in. It is the first work after the merge
   of the setup. Copy everything, because step 7 of the setup deletes this page.

## The issue about the pipeline

**Goal:** the project has a pipeline on GitLab that does the same as the one of the baseline on GitHub, and the baseline has it too.

**What it must do**

- On every merge request: the check of the specs, the tests of the scripts, and the check of large files. When the specs change, also build the
  web page and the PDF, and attach them.
- After every merge to `main`: run the check of the specs again, because two merge requests can each pass and be wrong together. When their files
  changed, also run the tests of the scripts, and publish the web page and the PDF at an address that stays the same.
- Use as few minutes as possible, because a private project has a limited number. Look up how GitLab counts them. A new push to a merge request stops the
  checks of the version before it.
- By hand: somebody chooses one job from a list, on any branch. A review by Claude only starts that way, and never blocks a merge. Labels never start a job.
- With a schedule, only when the owner wants it: start Renovate.

**To do**

- [ ] Get a copy of the baseline: `git clone https://github.com/RobinRietdijk/baseline`. Read `.github/workflows/`, `cicd/README.md` and `cicd/reviews/README.md`
      there, with the comments, because they say why each job works as it does. Read `cicd/setup/` and `.claude/skills/setup-project/` too.
- [ ] Look up in the documentation of GitLab how to do the same there. Don't translate the files line by line: keep what each job does, and use what
      GitLab has for it. Say it when something isn't possible, or needs a paid plan.
- [ ] Make the pipeline in a merge request of its own. Let every job run, and see each check fail once on a wrong file.
- [ ] Correct every text that says that there is no pipeline: `.claude/skills/git/platform.md`, `cicd/README.md`, `cicd/reviews/README.md` and `README.md`.
- [ ] After the merge, turn on *Pipelines must succeed*: `glab api --method PUT projects/:fullpath -F only_allow_merge_if_pipeline_succeeds=true`
- [ ] Bring it back to the baseline, after the owner agrees, because that is another repo. Follow the `git` skill of the baseline, and open a pull request there with:
  - the files of the pipeline, without anything about this project
  - `cicd/setup/host-files.ts`, with a test: a project on GitHub doesn't get these files
  - the same corrections in the texts for GitLab: the parts between `gitlab:start` and `gitlab:end`, and `platform-gitlab.md`
  - `gitlab.md` and `README.md`: remove what they say about the missing pipeline, and this issue. Add the setting *Pipelines must succeed*
