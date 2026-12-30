# The setup of a project on GitLab

This works for gitlab.com and for a GitLab of a company or school. GitLab has other words: a pull request is a merge request, and the code `GH-1` is
`GL-1`. `fill-names.ts` changes them in all files, except in the pages of the setup itself.

The commands need [`glab`](https://docs.gitlab.com/cli/), the program of GitLab. It finds the address of the repo by itself, so leave `:fullpath` as it is.

## What GitLab doesn't get

The pipeline of the baseline only works on GitHub. Tell the owner before step 2 what a project on GitLab misses, and continue when the owner agrees:

- **Checks:** Claude runs the checks itself, and puts the output in the merge request. GitLab doesn't stop a merge when one fails.
- **The spec document:** the PDF and the web page are only made on somebody's own computer, and aren't published.
- **Reviews by Claude:** the owner asks Claude for one, instead of starting it on the website. It runs on the owner's computer.
- **Updates of versions:** the free app of Renovate only works with a paid plan of GitLab. Without one, the owner runs Renovate, or asks Claude to look for new
  versions.

## Find the setup issue

`glab api 'projects/:fullpath/issues?state=opened&per_page=100' --jq '.[] | "\(.iid) \(.title)"'`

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

   By hand: *Settings*, *Merge requests*. Leave *Pipelines must succeed* off: without a pipeline, it blocks every merge.
3. Look at the result, because GitLab ignores a setting that it doesn't know:

   ```bash
   glab api projects/:fullpath/protected_branches/main --jq '{push_access_levels, merge_access_levels}'
   glab api projects/:fullpath --jq '{merge_method, squash_option, only_allow_merge_if_all_discussions_are_resolved, remove_source_branch_after_merge}'
   ```
4. **Updates of versions:** the owner decides whether to use Renovate. Explain the choices under "Set up" in
   [`cicd/README.md`](../../../cicd/README.md#update-the-versions), and follow the chosen one. Without Renovate, nothing proposes updates.
