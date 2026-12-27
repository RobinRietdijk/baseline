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
- **Test:** write the codes of the specs it proves above it, such as `PRJ.SEC.001`. Name a spec only when the test fails if the product
  doesn't meet it.
- **Written check:** where an automatic test isn't possible, write the steps and the result in the pull request, with the code of the spec.
- Never change or remove a test or check only to make it pass.

## Before the work is done

Run all checks of the repo, and put the result in the pull request. If one can't run, say so there. Then use the `docs` skill to update
the status of the specs and the other documents.
