<!-- baseline:start -->
# Baseline

A starting point for new projects, with or without code. The product specifications come first: they say what the finished product must
do, and all work follows them.

1. Make a repo from this one, on GitHub or GitLab, with the steps below.
2. Open the new repo in Claude Code. You need Node.js 26 and pnpm, which check the specs and build their document,
   Git 2.54 or newer with Git LFS for large files, and a sign-in that lets Claude write to the repo: `gh auth login` for GitHub, or `glab auth login` for
   GitLab, which the steps below already do.
3. Run one command. Claude asks about the product until it is clear, confirms that with you, writes the first specs with you from broad
   to detailed, and opens a pull request:

```
/setup-project
```

You can put a description behind the command. For a repo that already exists, see [below](#a-repo-that-already-exists). The setup removes
itself and this part of the page. Later, ask Claude to update the project from the baseline to get what improved here since then.

Everything below is the README of the new project, with `PROJECT_NAME`, `OWNER/REPOSITORY` and `PRJ` as the names to fill in. In all files, the parts
between `github:start` and `github:end` are for a project on GitHub, and those with `gitlab` for one on GitLab. The setup keeps the right ones. The
skills have no such parts: what they need to know about the website is in `.claude/skills/git/platform.md`, or `platform-gitlab.md` for GitLab.

The choices of the owner about the baseline itself are in [`cicd/setup/decisions.md`](cicd/setup/decisions.md). A new project doesn't get them.

## License

Everybody may use, change and share the baseline, under the [MIT license](LICENSE). Only the fonts of the spec document have
[their own license](cicd/spec-document/fonts/LICENSE). A project that you make with it is yours: you choose its license, or none.
The setup moves the license of the baseline to `cicd/LICENSE-baseline`. Keep that file when you share the project, because parts of the baseline are still in it.

## A new repo on GitHub

Use [Use this template](https://github.com/RobinRietdijk/baseline/generate). Don't include other branches, and call the main branch `main`.

## A new repo on GitLab

Install [`glab`](https://docs.gitlab.com/cli/), the program of GitLab, and copy the files to a new project. The first command signs you in, also for Git, and
the last one makes the project, which is private. For the GitLab of a company or school, use its own address in both:

```bash
glab auth login --hostname gitlab.com --setup-git-credential-helper
git clone https://github.com/RobinRietdijk/baseline web-shop
cd web-shop
rm -rf .git
git init --initial-branch=main
git add --all
git commit --message "Start from the baseline"
git remote add origin https://gitlab.com/my-account/web-shop.git
git push --set-upstream origin main
```

There is no pipeline for GitLab yet. Claude makes it for the first project there, right after the setup, and proposes it for this repo too. Until then, a
project on GitLab has no automatic checks, no published spec document, and no reviews by Claude that start on the website. Claude runs the checks and the
reviews on your own computer instead.

## A repo that already exists

Open the repo in Claude Code, and ask this:

```
Clone https://github.com/RobinRietdijk/baseline to a temporary folder outside this repo, and follow .claude/skills/setup-project/existing-repo.md in it
```

Claude first looks at what the repo has, and confirms with you what the product is. Then it adds the files that are missing, combines the ones that both have, and
writes the specs from what the product already does. It never overwrites a file of yours.

---
<!-- baseline:end -->

# PROJECT_NAME

What the project is, and who it is for.

## Where to find what

<!-- github:start -->
- Spec: what the finished product must do, as a [PDF](https://github.com/OWNER/REPOSITORY/releases/download/spec-latest/specification.pdf) or a
  [web page](https://github.com/OWNER/REPOSITORY/releases/download/spec-latest/specification.html).
  Download the web page and open it in a browser. The [source text](documents/spec/README.adoc) is in `documents/spec/`.
<!-- github:end -->
<!-- gitlab:start
- Spec: what the finished product must do. The [source text](documents/spec/README.adoc) is in `documents/spec/`. `pnpm -C cicd build-spec` makes a
  PDF and a web page of it on your own computer.
gitlab:end -->
- Project: [roadmap](documents/project/roadmap.md), [history](documents/project/history.md), [lessons](documents/project/lessons.md) and [written checks](documents/project/checks.md).

## Repository layout

```
.claude/skills/             how Claude works in this repo: specs, docs, git and code
.baseline.json              the version of the baseline that this repo has, for the skill update-from-baseline
.claude/settings.json       turns on the hook that stops a push to main
.github/                    the templates for issues and pull requests
.github/workflows/          the pipeline: pipeline.yml starts everything except the daily updates, rules.yml says what runs when
cicd/                       the scripts that check the specs, with their commands and versions
cicd/LICENSE-baseline       the license of the parts that come from the baseline, not of this project
cicd/hooks/                 the hook itself, and what it doesn't stop
cicd/reviews/               the reviews by Claude on pull requests, which are optional
cicd/spec-document/         script and styles that make the web page and the PDF
documents/project/          roadmap, history, lessons and written checks
documents/spec/             the source text of the spec
.gitattributes              the types of files that go to Git LFS
renovate.json5              when Renovate proposes updates of the versions
```
<!-- gitlab:start

`.gitlab/` has the templates for issues and pull requests. There is no pipeline, so [the checks](cicd/README.md) are started by hand.
gitlab:end -->
