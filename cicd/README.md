# Checks

<!-- github:start -->
Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

<!-- github:end -->
<!-- gitlab:start
Scripts that check the work before it is merged. This repo has no pipeline, so nothing starts them automatically: Claude runs them before opening or
updating a pull request, and puts the output in its description. That also means that GitLab can't stop a merge when a check fails.

gitlab:end -->
- `specs/`: checks the structure of the pages in [documents/spec](../documents/spec/README.adoc), and whether every active spec has a test or a
  [written check](../documents/project/checks.md). How tests name specs differs per project, and is in `test-marks.ts`. The files that end in `.test.ts`
  test the script itself.
- `spec-document/`: builds the web page and the PDF with all specs.
- `hooks/`: the [hook that stops a push to `main`](hooks/README.md). Git starts it on your own computer.
- `reviews/`: the instructions for the [reviews by Claude](reviews/README.md), which are optional.

<!-- github:start -->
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
| `manual` | `main` and every other branch | all checks. *Look for updates* can also start on every branch, but doesn't need the rule |
| `manual_on_branch` | every branch except `main` | the review by Claude |
| `manual_on_main` | only `main` | the message that `main` can't be reviewed |

GitHub shows the same list for every branch. A job that is chosen where it may not run fails, and says why.

To add a job to the list, put its name under `options` in [`pipeline.yml`](../.github/workflows/pipeline.yml), and add one of these rules
with that name to the job. The top of [`rules.yml`](../.github/workflows/rules.yml) shows how. Labels never start a job.

## Update the versions

[Renovate](https://docs.renovatebot.com) looks for new versions of the packages, the actions, Node.js, pnpm, the computers of GitHub, Claude Code for the
reviews and Renovate itself. It opens the pull requests, and the owner merges them. The settings are in [`renovate.json5`](../renovate.json5).

[`renovate.yml`](../.github/workflows/renovate.yml) starts it every day, with a GitHub App that only the owner controls. That is one job. In a public
repo it is free, and in a private repo its minutes count for the limit of the account. To use fewer, change `cron` there to once a week. The fix of a
leak then also waits up to a week.

| Kind of update | When |
| --- | --- |
| The fix of a known leak in a package that the project uses itself | within about a day, in a pull request of its own |
| Small updates | on the first day of the month, together in one pull request, and only versions that are at least a week old |
| Packages that other packages use | on the same day, in a second pull request. Renovate can't combine the two. The versions in it are at least a day old, which is the rule of pnpm |
| A new main version, which can break something | only after the owner ticks its box in the issue *Updates of versions* |

That issue lists everything that waits. Tick a box in it to get an update without waiting for its day. Renovate sees the box at its next run, or right away when you
[start](#start-a-job-by-hand) *Look for updates*. Without new versions there are no pull requests.
Its pull requests have no issue or code. Their branches start with `feature/renovate-`, and Renovate manages every branch with that name.

Merge a pull request when its checks pass and the notes in its description show nothing that breaks. The checks don't try the
workflow of the reviews: when a pull request changes `claude-review.yml`, start a review on it before merging. When it
changes `renovate.yml`, start *Look for updates* on its branch.

**Set up.** Nothing happens until the owner does this:

1. Make a [new GitHub App](https://github.com/settings/apps/new?public=false&webhook_active=false&url=https://github.com/OWNER/REPOSITORY&checks=read&contents=write&issues=write&pull_requests=write&statuses=write&vulnerability_alerts=read&workflows=write),
   only for this repo. This link fills in most of the page. An organization makes the app in its own settings. Check that the page says this:
   - **Name:** one that nobody on GitHub uses yet, such as `web-shop-renovate`. The homepage is the address of the repo.
   - **Webhook:** turn off *Active*.
   - **Repository permissions:** *Read and write* for *Commit statuses*, *Contents*, *Issues*, *Pull requests* and *Workflows*. *Read-only* for *Checks* and
     *Dependabot alerts*. GitHub adds *Metadata* itself.
   - **Where can this app be installed:** *Only on this account*.
2. On the page of the app, choose *Install App*, and install it for this repo only. The rules for `main` also apply to it, but GitHub doesn't have
   those for a private repo on a free account.
3. In the settings of the repo, under *Secrets and variables*, *Actions*, add the *Client ID* of the app as the **variable** `RENOVATE_APP_CLIENT_ID`.
4. On the page of the app, choose *Generate a private key*. Add the whole text of the file as the **secret** `RENOVATE_APP_PRIVATE_KEY`, on the same page as
   the variable. Never as a variable, because GitHub doesn't hide those. Then delete the file. The key stays valid until you delete it
   on the page of the app.
5. Turn on *Dependabot alerts* in the settings of the repo, under *Advanced Security*. GitHub then finds the leaks, and Renovate fixes them. Leave
   *Dependabot security updates* off, because it opens the same pull requests.
6. When the repo used the [Renovate app of the company Mend](https://github.com/apps/renovate) before, uninstall that one, and close its issue
   *Updates of versions*. The new app makes its own.
7. [Start](#start-a-job-by-hand) *Look for updates*. The issue *Updates of versions* must appear.

In a public repo, GitHub turns off the schedule when nothing happened in the repo for 60 days. Turn it on again under *Actions*, *Updates*.

When the project doesn't use Renovate, delete `renovate.json5` and `renovate.yml`, and in [`pipeline.yml`](../.github/workflows/pipeline.yml) the job `updates` and its
name in the list.

Two kinds of leaks don't get a pull request right away:

- **A package that only another package uses:** GitHub shows a warning on the page *Security* of the repo. Tick the box of the lock file
  (*lock file maintenance*) in the issue to get the newest versions of those packages.
- **Node.js and the actions:** nothing warns about them. Their fix comes with the small updates of the month. When you hear about a leak in one of
  them, tick the box of its update in the issue.

Renovate can't update the texts and the model below. Look at them when a new version arrives:

| What | Where |
| --- | --- |
| Texts that name the version of Node.js | `git grep -n -e "Node.js [0-9]" -e "or higher"` finds them, and `engines` in [`package.json`](package.json) |
| The model for the reviews | `CLAUDE_MODEL` in `claude-review.yml` |

<!-- github:end -->
<!-- gitlab:start
## Before every pull request

```bash
pnpm -C cicd install
pnpm -C cicd check-specs
pnpm -C cicd test
git lfs fsck --pointers HEAD
git ls-tree -r --long HEAD | awk '$4 > 5000000'
```

- The scripts are in TypeScript, and every command of pnpm first checks the types. Their packages are in this folder, apart from those of the project
  itself. They need Node.js 26 and pnpm. `pnpm -C cicd test` also tests the build of the spec document, in `cicd/spec-document/`. When the specs or
  that build changed, also run `pnpm -C cicd build-spec`, and look at the result.
- `git lfs fsck` finds files of the types in `.gitattributes` that should have gone to Git LFS. The last command must print nothing: it finds other files of
  more than 5 MB, which belong there too.

## Update the versions

[Renovate](https://docs.renovatebot.com) looks for new versions of the packages, Node.js and pnpm. It opens the pull requests, and the owner merges
them. The settings are in [`renovate.json5`](../renovate.json5).

| Kind of update | When |
| --- | --- |
| The fix of a leak that [osv.dev](https://osv.dev) knows, in a package that the project uses itself | right away, in a pull request of its own |
| Small updates | on the first day of the month, together in one pull request, and only versions that are at least a week old |
| Packages that other packages use | on the same day, in a second pull request. Renovate can't combine the two. The versions in it are at least a day old, which is the rule of pnpm |
| A new main version, which can break something | only after the owner ticks its box in the issue *Updates of versions* |

That issue lists everything that waits, and a box in it starts an update without waiting. Without new versions there are no pull requests.
Its pull requests have no issue or code. Their branches start with `feature/renovate-`, and Renovate manages every branch with that name.

Before merging a pull request, run the checks above on its branch, and read the notes in its description. Nothing runs the checks for it.

Two kinds of leaks don't get a pull request right away:

- **A package that only another package uses:** `pnpm -C cicd audit` shows them. Tick the box of the lock file (*lock file maintenance*) in the issue
  to get the newest versions of those packages.
- **Node.js:** nothing warns about it. Its fix comes with the small updates of the month. When you hear about a leak, tick the box of its update in the issue.

**Set up.** Nothing happens until the owner does this:

- **On gitlab.com, with a paid plan and the project in a group:** follow
  [the steps of Mend](https://docs.mend.io/integrations/latest/install-mend-developer-platform-for-gitlab-com), the company that runs Renovate for
  free. Choose *Renovate only*, and turn it on for only this project. The app itself can reach every project in the group, but the protection of `main`
  also applies to it.
- **Everywhere else, such as on the free plan:** [run Renovate yourself](https://docs.renovatebot.com/getting-started/running/). It needs a computer
  that starts it regularly, and an access token.

**Without Renovate**, or for what it leaves out, look for new versions when the owner asks for it, and update them in a pull request of their own:

- `pnpm -C cicd outdated` shows new versions of the packages. Keep the first number of `@types/node` the same as that of Node.js.
- `pnpm -C cicd view pnpm version` shows the latest pnpm. Its version is `packageManager` in [`package.json`](package.json). Run `pnpm -C cicd install` after
  a change.
- The latest LTS version of Node.js is on [nodejs.org](https://nodejs.org). After a new main version, also change `engines` in `package.json`
  and the texts that `git grep -n -e "Node.js [0-9]" -e "or higher"` finds.
- `pnpm -C cicd audit` finds known leaks in the packages, also in those that other packages use.
gitlab:end -->
<!-- github:start -->
## Run the scripts yourself

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26 and pnpm. All
commands and packages are in this folder, apart from those of the project itself. Run them from the main folder:

```bash
pnpm -C cicd install
pnpm -C cicd test
pnpm -C cicd check-specs
```

`pnpm -C cicd test` also tests the build of the spec document, in `cicd/spec-document/`.
<!-- github:end -->
