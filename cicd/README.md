# Checks for the pipeline

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc). The files that end in `.test.ts`
  test the script itself.
- `reviews/`: the instructions for the [reviews by Claude](reviews/README.md), which are optional.

## Start a job by hand

On GitHub, open *Actions*, *Pipeline*, *Run workflow*. Choose the branch under *Use workflow from* and the job from the list. It runs
once, on the newest version of that branch. GitHub refuses a branch that is older than this list: bring it up to date with `main` first.
*All checks* runs all jobs of *Validate* except the review.

A run by hand shows up as *Manual* on the pull request of that branch. It never counts for the required check `Validate / Result`, so
it can't block a merge, or hide a check that failed. To repeat a check that counts, open its run and choose *Re-run jobs*.

To add a job to the list, put its name under `options` in [`pipeline.yml`](../.github/workflows/pipeline.yml), and add the rule `manual`
with that name to the job. Labels never start a job.

## Run the scripts yourself

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. Run
them from the main folder:

```bash
pnpm install
pnpm test
pnpm check-specs
```
