# Checks for the pipeline

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc), and whether every active spec has a test or a
  [written check](../documents/project/checks.md). How tests name specs differs per project, and is in `test-marks.ts`. The files that end in `.test.ts`
  test the script itself.
- `git-names/`: checks that the title, the branch and the commits of a pull request have the code of the issue, as the
  [git skill](../.claude/skills/git/SKILL.md) says.
- `reviews/`: the instructions for the [reviews by Claude](reviews/README.md), which are optional.

## Start a job by hand

On GitHub, open *Actions*, *Pipeline*, *Run workflow*. Choose the branch under *Use workflow from* and the job from the list. It runs
once, on the newest version of that branch. GitHub refuses a branch that is older than this list: bring it up to date with `main` first.
*All checks* runs all jobs of *Validate* except the review and *Names*, because only a pull request has a title.

A run by hand shows up under *Validate* on the pull request of that branch, next to the checks that started by themselves. It has the
job *Started by hand* instead of *Result*. So it never counts for the required check `Validate / Result`, and can't block a merge or
hide a check that failed. To repeat a check that counts, open its run and choose *Re-run jobs*.

The rule of a job says where it may run by hand:

| Rule | Where | Used by |
| --- | --- | --- |
| `manual` | `main` and every other branch | all checks except *Names* |
| `manual_on_branch` | every branch except `main` | the review by Claude |
| `manual_on_main` | only `main` | the message that `main` can't be reviewed |

GitHub shows the same list for every branch. A job that is chosen where it may not run fails, and says why.

To add a job to the list, put its name under `options` in [`pipeline.yml`](../.github/workflows/pipeline.yml), and add one of these rules
with that name to the job. The top of [`rules.yml`](../.github/workflows/rules.yml) shows how. Labels never start a job.

## Run the scripts yourself

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. Run
them from the main folder:

```bash
pnpm install
pnpm test
pnpm check-specs
```

The check of the names compares the current branch with `origin/main`, and needs no packages:

```bash
node cicd/git-names/check.ts --title "GH-43: Title of the pull request"
```

For a branch in a stack, add `--base` with the branch below it.

`pnpm test` also tests the build of the spec document, in `documents/spec/build/`.
