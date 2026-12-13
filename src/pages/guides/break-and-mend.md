---
layout: ../../layouts/Text.astro
title: A broken journey, and the change that mends it
says: Break a rule of the example on purpose, read what the check says, follow the journey on the page, then look at a proposed change and apply it.
order: 2
---

# A broken journey, and the change that mends it

This guide breaks a rule of the example on purpose, reads what the check says, follows the broken journey on the page, and then applies a proposed change that mends it. It works on a copy of the example, so the example itself stays as it is. Do [the first guide](/guides/start/) before it.

## 1. Copy the example

In the clone of seefore:

```sh
cp -R examples/city-rides my-rides
cd my-rides
```

This folder holds `seefore.yaml`, so the commands below need no `--workdir`.

## 2. The rule

The team keeps its rule for card holds in `rules/rule-no-hold-left.yaml`.

```yaml
kind: end
name: No journey ends with the card still held, unless the ride is matched or started, or a later try is to charge or release it.
description: A hold that nobody charges or releases keeps the rider's money back for days. When a charge or release gets no answer, Billing marks it for another try. An expired hold keeps nothing back.
must:
  - data-hold:
      status:
        - unset
        - charged
        - released
        - release-due
        - charge-due
        - refused
        - expired
  - data-ride:
      status:
        - matched
        - started
```

An `end` rule checks the facts at the end of each journey. Here, Billing can leave the fare marked `held` only while the ride is `matched` or `started`. If a release goes unanswered after cancellation, Billing must mark it `release-due` so it can try again.

## 3. Break a journey

Open `scenarios/scenario-cancel-a-ride.yaml` and find `flow-release-hold`. Billing tries again when the Payment service gives no answer. Once the tries are used up, `exhausted: next` leads to the step that marks the release for another try.

```yaml
  - flow: flow-release-hold
    on:
      expired: next
      no-answer: retry
      exhausted: next
```

Make the cancel stop there. At `exhausted`, change `next` to the name of a new ending:

```yaml
  - flow: flow-release-hold
    on:
      expired: next
      no-answer: retry
      exhausted: hold-left
```

And add that ending under `ends`, above `too-late`:

```yaml
  hold-left:
    name: The ride is cancelled. Billing still shows the fare as held.
```

It is the kind of shortcut that looks harmless in a design: the ride is cancelled either way.

## 4. What the check says

```sh
seefore check
```

```text
scenarios/scenario-cancel-a-ride.yaml:65:5: error: A journey of `scenario-cancel-a-ride` that ends at `hold-left` breaks the rule `rule-no-hold-left`, “No journey ends with the card still held, unless the ride is matched or started, or a later try is to charge or release it.”.
  Mend: Mend the journey, or list `scenario-cancel-a-ride` in `debt` for now.
```

and, at its end:

```text
95 records read. 1 error, 1 warning. 4 for information.
4 rules: 3 hold, 1 broken.
```

The check found one journey where the ride is cancelled and Billing still shows the fare as held. Without an answer from the Payment service, Billing cannot tell whether the bank released the hold. The command exits with 1, so a build can fail on this rule.

The warning says that no journey reaches `flow-release-later` anymore. Three informational notes describe the starting assumptions. The fourth explains that `hold-left` has no `require` or `unchanged` check of its own. The team's rule still catches the problem.

## 5. See it on the page

```sh
seefore --server
```

- **Rules** now carries a red dot, and the rule says which scenario breaks it.
- Open **Features**, then "Cancel a ride", and start with a matched ride. At "Release the hold on the card", choose "No answer from the Payment service". On the next try, choose "The tries are used up". The page shows the broken rule and the ending "The ride is cancelled. Billing still shows the fare as held."

Leave the server running, or stop it with Ctrl+C.

## 6. Look at the proposed change

The example holds one open change. A change is a file in `changes/`: what somebody asked for, and the records it adds, updates and removes.

```sh
seefore list changes
```

```text
changes/change-late-cancel-fee  Charge a fee when a rider cancels late  the corrector: 7 open  7f76e0e0
```

The line says that the change has a review, that seven of its points are open, and that the next step is with whoever corrects the change.

On the page, open **Changes**, then the change. Its pages are in the sidebar:

- **Need**: what was asked, what the person answered, and what was assumed without them.
- **Records**: what the change adds, updates and removes.
- **Scenarios**: the journeys it touches, as they would be.
- **Review**: the points a review found, each with what it is about.

This change rewrites the steps of "Cancel a ride". If the Payment service never answers, Billing marks the fee or release for another try. A ride that has already started keeps its hold because it is too late to cancel. The rule holds again.

## 7. Apply it

```sh
seefore apply change-late-cancel-fee
```

```text
+ data/data-fee
+ flows/flow-check-late
+ flows/flow-tell-billing-cancel
+ flows/flow-charge-fee
+ flows/flow-fee-later
+ rules/rule-fee-only-when-late
~ connections/connection-api-billing: data
~ scenarios/scenario-cancel-a-ride: description, steps, ends
~ apps/app-billing: description
~ data/data-hold: description
- context/context-free-cancel
Review: 7 blocks open.
The model has 1 error of its own: `seefore check` lists it.
Applied: 6 added, 4 updated, 1 removed. `status: applied` is written.
100 records read. No problem. 3 for information.
```

`apply` writes the change into the files of the model and marks the change applied. It tells you that seven points of the review still block, and applies all the same: the decision is yours. In real work you would answer the review first, by correcting the change or by saying why a point does not hold.

```sh
seefore check
```

```text
100 records read. No problem. 3 for information.
4 scenarios walked.
5 rules: 5 hold.
```

The journey is mended, and the change brought a fifth rule with it.

## With Claude Code

The same steps have skills, for a change to a model of your own:

- `/seefore:change` drafts a change from what you want changed. It asks what only you know, and writes down what it assumed.
- `/seefore:review` reads the change with four readers at once, each with a lens of its own, and writes their points as one review.
- `/seefore:answer` corrects the change point by point, and applies or rejects it at your word.

## Next

[The command](/guides/command/) lists every verb. [Recipes](/recipes/) show how to write situations that come up often.
