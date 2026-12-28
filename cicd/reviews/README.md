# Reviews by Claude

Claude reviews a pull request like a colleague in the team who knows the project and the issue, but was not there when the change was
made. It looks for mistakes, questions the decisions and the direction of the solution, and checks whether the goal is reached and
the specs and the git rules are followed. It works for any kind of project, with or without code. The review is a comment on the pull
request. It is advice, and never blocks a merge.

## Use

Add the label `review` to a pull request. GitHub takes the label off by itself, and adding it again gives a new review. A review never
starts by itself, because it uses the limits of the Claude subscription.

- **Fresh eyes:** the reviewer doesn't know the conversation in which the change was made. So it judges the result, not the reasoning
  of the author.
- **Any format works:** Claude looks for the issue by itself. Without an issue or a description, it says which goal it assumed.
- **Access:** Claude can read all files of the repo, the pull request, and the issues. It can't change or run anything.

No review appears when:

- the pull request has merge conflicts, because GitHub then doesn't start the workflow;
- the pull request comes from a fork, because GitHub gives that no access to the token;
- the label was added right after a push. Wait until the checks have started.

The review is a job of the pipeline, under *Validate*. The required check, `Validate / Result`, doesn't wait for it, so a review that
fails or is still running never blocks a merge. Adding the label also runs the other checks again.

## Set up

1. Run `claude setup-token` on your computer. On GitHub, open *Settings*, *Secrets and variables*, *Actions*, and save the token as a
   repository secret with the name `CLAUDE_CODE_OAUTH_TOKEN`. Never put it in a file. It is valid for one year, and the same steps
   replace it.
2. Make the label, under *Issues*, *Labels*, or with this command. Fill in the address of the repo for `REPO`:
   `gh api repos/REPO/labels -f name=review -f color=5319E7 -f description="Let Claude review this pull request"`

## Change

| What | Where |
| --- | --- |
| The instructions of the reviewer | [`prompt.md`](prompt.md) |
| The model and the version of Claude Code | the top of [`claude-review.yml`](../../.github/workflows/claude-review.yml) |
| How Claude prepares for a review and handles the findings | [the skill `claude-reviews`](../../.claude/skills/claude-reviews/SKILL.md) |

## Remove

The reviews are optional. Do these steps in one commit, because the pipeline doesn't start when it refers to a file that is gone:

1. Delete `.github/workflows/claude-review.yml`, `.claude/skills/claude-reviews/` and this folder.
2. In `.github/workflows/pipeline-validate.yml`, delete the job `review` and the part `secrets` at the top.
3. In `.github/workflows/pipeline.yml`, delete the parts `permissions` and `secrets` of the job `validate`, with their comment.
4. In `.github/workflows/rules.yml`, delete the rule `manual_review_on_pull_request`.
5. Delete every mention that this command still finds:
   `git grep -n -i -e claude-review -e cicd/reviews -e "reviews by claude" -e manual_review -e CLAUDE_CODE_OAUTH_TOKEN`

Then delete the label and the secret on GitHub, if they exist.
