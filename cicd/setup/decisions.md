# Decisions about the baseline

The choices of the owner about the baseline itself. They stay until the owner changes them, and a later decision replaces an earlier one. A project that is
made from the baseline doesn't get this file, because the setup deletes the folder. Rules that also count for those projects are in the skills, and are only
named here when the reason is useful.

When the owner makes a new decision about the baseline, add it here in the pull request that carries it out.

## What the baseline is

- The specs lead: the design, the work and the tests follow from them.
- Nothing in it is about one language or tool, and a project doesn't need code. The tools of the baseline itself are in `cicd/`, so that a project can choose
  its own package manager.
- It works on GitHub and GitLab, except for the pipeline. The first project on GitLab makes that one, and brings it back to the baseline.
- The skills don't name a platform. What only counts for one is on the page `platform.md` next to the `git` skill. The setup may name platforms.
- Everybody may use it, under the MIT license. A project doesn't get that license as its own. It only keeps the notice, in `cicd/LICENSE-baseline`, because the
  license asks for that.

## How it is written

- No arbitrary limits in numbers, such as "three to seven specs", "at most five points" or "only the last five comments". Say what decides how many are needed.
- A step that removes something says clearly that it only counts when the project doesn't need that part.
- Prefer an agreement or a choice per project to a rule that the pipeline enforces.

## Setup

- It starts with a description of the product, asks until that is clear, and only continues after the owner confirmed it. The specs then go from
  broad to detailed, with room to change earlier ideas.
- The owner chooses a logo, or Claude makes one. The colours of the spec document match its tone.
- A repo that already exists can get the baseline too, and every project can get later improvements.

## Checks

- Nothing checks the codes of issues, such as `GH-43`. They are an agreement, and a tiny fix needs no issue.
- How tests name the specs differs per project, because languages differ. An annotation is best. A spec that no test can prove gets a written check.
- A topic can have a page without specs, because a planned topic is normal while the specs grow.
- Every test covers one thing, so that a failure shows what is wrong.

## Pipeline and reviews

- Use as few minutes as possible: small checks share one job on the cheapest machine, and only run when they can have another result.
- Labels never start a job. Jobs by hand start from one list, under *Run workflow*.
- A review by Claude is optional and advice. It never blocks a merge, and only starts when somebody asks for it.
- A new review first checks the open points of all earlier ones.
- Renovate proposes the updates: leaks right away, the rest together and later.

## Work on the baseline

- A pull request starts from `main`. It is only in a stack when it can't work without another open one.
- Always use the newest version of Git. The hook that protects `main` needs 2.54.
- The baseline has no files in Git LFS, because GitHub doesn't allow them in a template. So its fonts are normal files.
