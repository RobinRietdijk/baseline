# Checks for the pipeline

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc), and whether every active spec has a test or a
  [written check](../documents/project/checks.md). How tests name specs differs per project, and is in `test-marks.ts`. The files that end in `.test.ts`
  test the script itself.
- `reviews/`: the instructions for the [reviews by Claude](reviews/README.md), which are optional.

## Start a job by hand

On GitHub, open *Actions*, *Pipeline*, *Run workflow*. Choose the branch under *Use workflow from* and the job from the list. It runs
once, on the newest version of that branch. GitHub refuses a branch that is older than this list: bring it up to date with `main` first.
*All checks* runs all jobs of *Validate* except the review.

A run by hand shows up under *Validate* on the pull request of that branch, next to the checks that started by themselves. It has the
job *Started by hand* instead of *Result*. So it never counts for the required check `Validate / Result`, and can't block a merge or
hide a check that failed. To repeat a check that counts, open its run and choose *Re-run jobs*.

The rule of a job says where it may run by hand:

| Rule | Where | Used by |
| --- | --- | --- |
| `manual` | `main` and every other branch | all checks |
| `manual_on_branch` | every branch except `main` | the review by Claude |
| `manual_on_main` | only `main` | the message that `main` can't be reviewed |

GitHub shows the same list for every branch. A job that is chosen where it may not run fails, and says why.

To add a job to the list, put its name under `options` in [`pipeline.yml`](../.github/workflows/pipeline.yml), and add one of these rules
with that name to the job. The top of [`rules.yml`](../.github/workflows/rules.yml) shows how. Labels never start a job.

## Update the versions

Every month, Dependabot opens pull requests with new versions of the packages, the actions and Claude Code for the reviews. The settings
are in [`.github/dependabot.yml`](../.github/dependabot.yml). Its pull requests have no issue, and the check of the names accepts them.
Merge one when its checks pass and the notes in its description show nothing that breaks. The checks don't try a new version of Claude
Code: start a review on that pull request before merging it.

Dependabot can't update the versions below. Look at them when its pull requests arrive, and update them in a pull request of their own:

| What | Where |
| --- | --- |
| Node.js | `node-version` in the workflows, and `engines` and the first number of `@types/node` in every `package.json`. For a new main version also the texts that `git grep -n -e "Node.js [0-9]" -e "or higher"` finds |
| pnpm | `packageManager` in the main `package.json`. Then run `pnpm install` |
| The computers of GitHub | `runs-on` in the workflows |
| The model for the reviews | `CLAUDE_MODEL` in `claude-review.yml` |

`git grep -n -e node-version: -e '"node":' -e packageManager -e runs-on: -e CLAUDE_MODEL:` finds the places in the workflows and packages.

GitHub can't read the packages in the `pnpm-lock.yaml` that this version of pnpm writes. So it gives no warnings about leaks in them. Run
`pnpm audit` when the monthly updates arrive: it also finds leaks in packages that other packages use, which Dependabot doesn't update by itself.

## Run the scripts yourself

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. Run
them from the main folder:

```bash
pnpm install
pnpm test
pnpm check-specs
```

`pnpm test` also tests the build of the spec document, in `documents/spec/build/`.
