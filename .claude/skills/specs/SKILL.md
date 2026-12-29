---
name: specs
description: How all work in this repo follows from the specs, and how it is proven that a spec is met. Use before designing, making, changing or testing any part of the product.
---

# Work from the specs

The specs in `documents/spec/` say what the finished product must do. They apply to every kind of work, such as a design, a text, a
drawing or code.

## Before the work

- Read the specs for the topic, and the overarching specs they link to. Make only what a spec asks for.
- Name the codes of the specs in the issue, so that it is clear when the work is done.
- The work follows the specs, never the other way round. If the work doesn't meet a spec, change the work. If a spec seems wrong,
  impossible or missing, don't change it and don't work around it. Tell the owner which spec it is, why, and what fix you propose.
  Until the owner decides, continue only with work that doesn't depend on it.

## Proof

Every spec needs a test or a written check before it can be *Active*.

- Decide how to prove the spec before the work starts. A spec that can't be proven isn't clear enough: tell the owner.
- **Test:** write a line above it with the codes of the specs it proves, such as `Proves: PRJ.SEC.001, PRJ.SEC.002`, in a comment of the
  language. Name a spec only when the test fails if the product doesn't meet it. Only symbols can come before `Proves:`. In a language
  whose comments start with a word, use another form of comment, or a written check.
- **Written check:** where an automatic test isn't possible, write the steps and the result in `documents/project/checks.md`, with the
  same line:

  ```markdown
  ### 2.1 Reading from a distance

  Proves: PRJ.SCREEN.001

  - **Steps:** the screen was read from 5 metres, in daylight and in the dark.
  - **Result:** all text was readable. 2026-12-29, version v1.2.0.
  ```

- **Overarching spec:** it needs proof too. When the specs below it cover it completely, a written check that says so is enough.
- `pnpm check-specs` reports an active spec without that line. It can't see whether the test or check really proves the spec, so read
  that yourself.
- When a spec changes, or the part that a written check is about, do the check again and update its result.
- Never change or remove a test or check only to make it pass.

## Before the work is done

Run all checks of the repo, and put the result in the pull request. If one can't run, say so there. Then use the `docs` skill to update
the status of the specs and the other documents.
