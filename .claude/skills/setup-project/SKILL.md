---
name: setup-project
description: Sets up a new project from this baseline. Asks what the product is until it is clear, confirms that with the owner, and then writes the first specs together, from broad to detailed.
argument-hint: "[description of the product]"
disable-model-invocation: true
---

# Set up a new project

The result is a repo with the name and the goal of the project, its first specs, and only the parts it needs. The product can be
anything, also something without code, and there can be more than one. After the setup, the other skills take over.

What the owner already wrote about the product: $ARGUMENTS

Do the steps in order. Talk about the product, not about files.

## GitHub or GitLab

`git remote get-url origin` shows where the repo is. Read the page for it, which has the commands of the steps below:

- `github.com`: [`github.md`](github.md)
- `gitlab.com`, or the GitLab of a company or school: [`gitlab.md`](gitlab.md)

Ask the owner when the address doesn't make it clear. Another website isn't supported: say so, and stop.

## Continue after an interruption

First check the repo: `git remote get-url origin` must be the repo of the new project. If it is `RobinRietdijk/baseline`, stop: the owner
makes a repo of their own first, as the [README of the baseline](https://github.com/RobinRietdijk/baseline#readme) says, and runs this command there.

Then look for the open issue of the setup, with "Find the setup issue" on the page of the website. Its title ends with `Set up the project`, such as
`GH-1: Set up the project`. An issue with another title is not the one.

- **There is one:** the setup was started before. The issue has the confirmed understanding and a list of what is done. Switch to its
  branch, compare the list with the commits, tell the owner where you continue, and go on with the first to-do that isn't ticked.
- **There is none:** nothing has been written yet. Start with step 1. When the repo also has work of its own, do this
  setup, but learn the product and write the specs from that work, as steps 2 and 4 of [`existing-repo.md`](existing-repo.md) say.
  The specs still go in the pull request of the setup.

## 1. Check the start

- Claude must be able to write to the repo and its issues: do "Check the access" on the page of the website.
- If the repo isn't private, tell the owner before asking anything about the product: everybody can read the issues,
  the specs and the pull requests. Continue when the owner agrees, or has made the repo private.
- `git status` must be clean, and the default branch must be called `main`.
- `node --version` must be 26 or higher, and `pnpm --version` must work. The check and the build of the specs need them, whatever the
  product is. `git lfs version` must work too, for large files, and `git --version` must be 2.54 or higher, for the hook that protects `main`.
  If one is missing or too old, tell the owner how to install it.
- **In a cloud session**, the owner can't install anything. If Node.js is too old there, install version 26 from `nodejs.org` yourself, outside the
  repo, and put it first in the `PATH` of every command. An older Git doesn't have to stop the setup there. Then run `pnpm -C cicd install` and
  `pnpm -C cicd exec playwright install chromium`, which gets the browser for the pictures of the logo and the PDF. If its download is
  refused, ask the owner to allow `cdn.playwright.dev` in the network settings of the cloud environment. That may only work in a new
  session, so do it before the questions about the product.

Change nothing in the repo before step 4.

## 2. Ask until the product is clear

If there is no description yet, ask one open question: what do you want to make, who is it for, and what can they do with it when it
is finished? Let the owner answer in their own words.

Then ask about what is still unclear, and only what the owner hasn't answered yet. Ask in several rounds when there is a lot. Build on the
answers, and keep asking until you can explain each of these without guessing:

- the users, and the problem that the product solves for them
- the product, or the products and how they belong together
- the main things the finished product must do, and how the owner will see that they work
- what the product will not do
- the limits, such as safety, privacy, laws, cost, size, speed, and what it must work with
- choices the owner has already made, and why

Say it when two answers contradict each other, or when an idea has a problem or a simpler alternative. The owner decides. "I don't know
yet" is a good answer: remember it as an open point.

## 3. Confirm the understanding

Write down in your own words what you understood: the goal, the users, the main things the product must do, what it will not do, the
limits, and the open points. Keep it short.

Ask whether this is correct. Correct it and ask again, until the owner says yes. **Don't continue without that yes.** Everything after
this step is based on it.

## 4. Choose the names and start the work

Propose these at once, and let the owner correct them:

| Choice | Proposal |
|---|---|
| Name of the project | From the description. Only letters, digits, spaces and `. , ( ) -` |
| Code at the start of every spec | 2 to 10 capitals, such as `SHOP`. It can't change later |
| Address of the repo | From `git remote get-url origin`, such as `my-account/web-shop`, with GitHub or GitLab |
| Logo | An image of the owner, or one that Claude makes. Ask, because the logo of the baseline doesn't stay |
| License | Only for a public repo. None, or one that fits what the owner wants to allow. Ask, and explain the choice as below |
| Code in the project | Yes or no, from the description. Decides whether the `code` skill stays |
| Reviews by Claude on pull requests | Yes or no. Ask, because they are optional, and use the limits of the owner's Claude subscription |

Then:

1. Make the issue and the branch with the `git` skill, such as the issue `GH-1: Set up the project` and the branch
   `feature/GH-1-set-up-project`. On GitLab, use "Before the names are filled in" on its page instead. Use exactly that title after the code,
   because a later conversation looks for it. All commits below carry that code. The issue has:
   - the confirmed understanding and the choices from the table
   - every step from here to the end as a to-do: the names, the logo with its colours, the license, the parts to remove, the goal, each round of specs, the settings of
     the repo, and all of step 7, each with enough detail to do it without this page, because step 7 deletes it

   Tick a to-do as soon as it is done and pushed, so that a later conversation knows where to continue.
2. Run `node cicd/setup/fill-names.ts --code SHOP --name "Web shop" --repository my-account/web-shop --host github` with the chosen names,
   and `--host gitlab` for GitLab. That also changes the words, commands and templates, and removes the pipeline of GitHub. It also writes
   `.baseline.json`, which remembers the version of the baseline for later updates. When it warns that the version was chosen by its date, tell the
   owner, and compare that version with the first commit of the project. Commit.
3. Run `git lfs install --local`. Only if the product will have types of large or binary files that aren't in `.gitattributes` yet, add them
   there and commit.
4. Write the goal, in the style of the `docs` skill. Commit.
   - `README.md`: briefly what the project is, and who it is for.
   - `documents/project/roadmap.md`: the project goal, and in *Now*, *Next* and *Later* the order in which the owner wants to have
     things. Add what the product will not do, and the choices the owner made, under *Decisions*.
5. Replace the logo, and match the colours to it, with the steps below. Commit.
6. Only if the owner chose a license, add it with the steps below. Commit.

**The logo** is on the cover of the spec document, and is the icon of its web page. It is the only file in `cicd/spec-document/` with the name
`logo`, and can be an `.svg`, `.png`, `.jpg`, `.jpeg` or `.webp`, in small letters.

- **The owner has an image:** ask for the file. Convert another type of image to `.png`. Don't change how the image looks without asking. The web page
  contains the whole image, so propose a smaller copy of a large one: 1800 pixels wide is enough for the cover.
- **Claude makes one:** ask what it should show or feel like, and which colours the owner likes or doesn't want. Draw different ideas as SVG, and
  show them to the owner next to each other as pictures, large and as small as an icon. Change them until the owner picks one. Give the SVG a
  `viewBox`, simple shapes that stay clear when small, and no text that needs a font. Don't imitate the logo of an existing brand.

The owner chooses from pictures, not from code or descriptions. Put the ideas on one web page in `out/`, which Git ignores, and make a picture of it. Look
at the picture yourself first, then show it or tell the owner where it is:

```bash
pnpm -C cicd install
pnpm -C cicd exec playwright install chromium
pnpm -C cicd exec playwright screenshot --full-page "file://$PWD/out/logo.html" "$PWD/out/logo.png"
```

Delete the `logo.svg` of the baseline, unless the new logo has the same name. An image other than SVG goes to Git LFS by itself: `git lfs status`
must show it before the commit.

**The colours** of the web page and the PDF match the tone of the logo. Look at the image, and choose the two at the top of
`cicd/spec-document/colors.css`. All other colours follow from them, and text stays easy to read with every choice.

- `--cover` is the background behind the logo. Take a dark or a light shade that fits the logo, and on which every part of it is easy to see. A dark
  logo needs a light cover. When the image has a background of its own, use that colour.
- `--accent` is for lines and numbers. Take a strong colour from the logo that is easy to see on both white and `--cover`. A logo without colours gets a
  gray.

Show the owner the logo on `--cover` with a line in `--accent`, and change the colours until the owner agrees. When Claude makes the logo, show each idea
with its own colours, so that the owner picks them together.

**The license** says what other people may do with the project. It only matters when they can see it, so don't ask about it for a private repo.

- Explain in simple words what the choice means. Without a license, others can read the files, but may hardly use them. That is a good choice when
  the owner doesn't want to share the work. A license can be added later, but can't be taken back for a version that others already have.
- Ask what others may do: use it for anything, only when they share their changes in the same way, or something else. Then propose one that fits, also to
  the kind of work: a license for software doesn't fit texts or images well. This isn't legal advice: say so when much depends on it.
- Look up the official text on the page of the website, and never write it from memory. Put it in the file `LICENSE` in the main folder.
- Many licenses have a line with a year and a name. Ask the owner which name to use. This is the one place where the owner is named.
- The baseline has a license of its own, which the script of point 2 moved to `cicd/LICENSE-baseline`. It is only about the parts that come from the baseline.
  Keep it, whatever the owner chooses, also without a license for the project. When the owner had already put a license of their own in `LICENSE`, the script
  moved that one by mistake: put it back, and take the one of the baseline from its repo.
- Fonts and other parts of somebody else keep their own license, such as `cicd/spec-document/fonts/LICENSE`.

**Only when the project doesn't need a part**, remove it. Every part stays by default. Remove one only after the owner has said, in answer
to the table above, that the project doesn't need it. When the owner said yes, or the answer isn't clear, keep it: a part can also be
removed later.

| Only if the owner said | Then remove |
|---|---|
| No reviews by Claude | The reviewer, with the steps under *Remove* in `cicd/reviews/README.md` |
| No code in the project | `.claude/skills/code/`, and `code` in the layout in `README.md` |

Commit each removal on its own.

## 5. Write the first specs, from broad to detailed

Read `documents/spec/README.adoc` first. The specs describe the finished product, not the first version. Every round below goes the same
way: propose a table with the short description and the demand of each spec, change it until the owner agrees, then write it down with
"Adding or changing a spec" in the `docs` skill, run the check, and commit.

1. **The product as a whole:** the overarching specs, on the page `product.adoc`. One for each main thing the product must do or
   guarantee, as many as the product needs.
2. **The structure:** the main parts of the product, what each part is responsible for, and what they must exchange or keep apart. Say
   what is required, not how it is built. The topics follow from this, each with a code and a page of its own. A page can be without
   specs until the topic is worked out. The document then shows "No specs yet".
3. **The details, one topic at a time:** start with the topic that is most important or most uncertain. After each topic, ask whether the
   owner wants to do the next one now or later. A topic for later keeps its page, and gets an issue in step 7.

**Look back after every round.** Did the owner learn something that changes the goal, an earlier spec or the structure? Is something
missing, contradictory or no longer needed? Say so, and change the broader spec before going into more detail. When the understanding from step
3 changes, confirm it again, and update the issue and the roadmap.

For every spec:

- It is one demand that a test or a written check can prove.
- Never choose a number, limit or behaviour silently. Ask, or leave the spec out and add it to the open points.
- Write every spec that the owner can decide on now. Don't fill the gaps with guesses.
- It gets the status *New* and today's date. The owner agrees here in the conversation, so all these specs go in the pull request
  of the setup.

Both pages with example specs are replaced: write the overarching specs over the example in `product.adoc`, and delete `security.adoc` when
the product has no such topic. Start every topic at number `001`. Specs that the owner agreed on in this conversation and that change before
the pull request is merged need no line in their history.

Check the result, and fix what it reports:

```bash
pnpm -C cicd check-specs
pnpm -C cicd build-spec
```

Look at `out/spec/specification.pdf` yourself, also at the logo and the colours, and tell the owner where it is.

## 6. Set up the repo

Say what you are going to set, and do it after the owner agrees. The steps are under "Set up the repo" on the page of the website. If a command is refused,
give the owner the step to do by hand, and continue.

## 7. Finish

1. Make an issue for every topic that still needs details, with what is already known and the open points.
2. Check that the setup issue has the steps below as to-dos. Then delete `cicd/setup/` and `.claude/skills/setup-project/`.
3. Run `git grep -n -e PRJ -e PROJECT_NAME -e OWNER/REPOSITORY`, which must find nothing, then `pnpm -C cicd test` and `pnpm -C cicd check-specs`.
4. Commit, push, and open the pull request with the `git` skill. List every open point under "Please check".
5. Tell the owner that the project can get later improvements of the baseline by asking for it, and what to do next: read the specs and merge.
   On GitHub, the links to the spec in `README.md` work a few minutes after the merge. On GitLab, give the owner the PDF and the web page in `out/spec/`.
   Then propose the next issue: the most important topic without details, or the smallest version that the owner can try, with the
   codes of the specs it meets.
6. The baseline has no rules for one language or tool on purpose. When the project uses one, propose to add its formatter, linter,
   tests and conventions to the `code` skill and the pipeline, or a skill of its own for other kinds of work. For its tests, first agree on
   how they name the specs, as the `specs` skill says.
