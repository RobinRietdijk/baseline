# The setup of a project on GitHub

`REPO` is the address of the repo, such as `my-account/web-shop`.

## Find the setup issue

`gh api --paginate 'repos/REPO/issues?state=open&per_page=100' --jq '.[] | "\(.number) \(.title)"'`

## Check the access

`gh api repos/REPO --jq '{push: .permissions.push, issues: .has_issues, private}'` must show `true` for `push` and `issues`. If not, stop, and
help the owner to sign in with `gh auth login`, to give Claude access, or to turn on issues. The repo is private when `private` is `true`.

## The text of a license

`gh api licenses` lists the common ones, and `gh api licenses/mit --jq .body` shows the text of one. A cloud session refuses this command.
Then, and for another license such as one of Creative Commons, use the official text in the list of SPDX, with the name of the license there:
`curl -fsS https://raw.githubusercontent.com/spdx/license-list-data/main/text/CC-BY-4.0.txt`

## Set up the repo

1. **Rules for `main`:** nobody can push to it. A change needs a pull request with resolved conversations and a passed
   `Validate / Result`, and is merged with a merge commit:
   `gh api repos/REPO/rulesets --input cicd/setup/ruleset.json`
   By hand: *Settings*, *Rules*, *Rulesets*, *Import a ruleset*. GitHub refuses it for a private repo on a free account. Then tell the owner
   that only [the hook](../../../cicd/hooks/README.md) protects `main`, and only in a clone with Git 2.54 or newer where `turn-on.sh` ran.
2. **Finished branches:** GitHub deletes the branch of a pull request after the merge:
   `gh api -X PATCH repos/REPO -F delete_branch_on_merge=true`
   By hand: *Settings*, *General*, *Automatically delete head branches*.
3. **Reviews by Claude**, only when chosen: follow the setup in `cicd/reviews/README.md`. The owner makes and saves the token. Never ask for
   it in the conversation.
4. **Updates of versions:** the owner decides whether to use Renovate. Explain what it does, and follow the setup in
   [`cicd/README.md`](../../../cicd/README.md#update-the-versions). The owner makes the app and saves its key. Never ask for the key in the conversation.
   Without Renovate, nothing proposes updates. Then remove it, as described there.
