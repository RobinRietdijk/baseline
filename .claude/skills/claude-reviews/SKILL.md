---
name: claude-reviews
description: How to ask for and handle the reviews that Claude writes on pull requests. Use before opening or updating a pull request, when a pull request gets a review by Claude, and when the owner asks for one.
---

# Reviews by Claude

The job *Review by Claude* reviews a pull request with fresh eyes: it knows the repo, but not the conversation behind the
change. The review is a comment on the pull request. It is advice, and never blocks a merge. How it works, and how to change or remove
it, is in [`cicd/reviews/README.md`](../../../cicd/reviews/README.md).

## Before the review

- Start the description of the pull request with the goal: what must be true after the merge, and which limits apply. The reviewer
  checks the change against it, and knows only the pull request, the issue and the files of the repo. So leave nothing out that is
  only known from a conversation.
- Say what is not done yet or was solved in another way than the issue asks, and why.
- The owner decides when a review runs, because it uses the limits of their subscription. Start one only when the owner asks
  for it. Suggest a review when a change is large or risky.
- The owner starts it on GitHub, under *Actions*, *Pipeline*, *Run workflow*. To start it yourself, with the branch of the pull request:
  `gh api repos/OWNER/REPOSITORY/actions/workflows/pipeline.yml/dispatches -f ref=<branch> -f 'inputs[job]=Review by Claude'`

## After the review

- Read the review before asking the owner to merge. Check every point yourself before changing anything, because the reviewer can be
  wrong. A reviewer always finds something, and fixing everything makes the result more complicated than needed.
- When it says that the goal is not reached, change the work. Change the goal only after the owner agrees.
- **Must fix:** fix the points that are right. A point about the text of a spec goes to the owner, with a proposed fix.
- **Optional:** follow a point only when it makes things simpler, or when the owner wants it.
- Answer in one comment on the pull request: what is fixed, and for every point that is not, one line with the reason. The owner can
  then decide otherwise.
- Don't ask for a new review after the fixes. The owner starts one when they want it.
