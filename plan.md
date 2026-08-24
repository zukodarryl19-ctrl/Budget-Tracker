# Budget Tracker — Plan

A proposed roadmap, building on the README's existing "Planned next" list and
the recent header/ring redesign. Nothing here is implemented yet — this is
for you to review before any of it gets built. Phases 1 and 2 are written in
full detail since they're up first; later phases are lighter until we agree
on Phase 1/2.

## Recently shipped (context, not part of the plan)

- Circular budget ring in the header: 10 fixed-size arc segments, each worth
  1/10th of the total budget. Spent segments turn neutral gray in place
  (they don't shrink or disappear); remaining segments shift green → red
  based on how much of the total is left.
- Redesigned "Edit budget" panel (card layout, color-coded category rows).
- "Edit budget" is now a prominent solid pill button instead of a text link.

---

## Phase 1 — Fix gaps in the core flow ✅ done

The app can add and delete things, but it can't *correct* things, and it can
lose data without warning. These three fixes close those gaps. They're all
small, self-contained changes — none of them touch how the app stores data.

### 1. Edit a transaction ✅

**The problem today:** if you log "$45 Groceries" but meant "$54," your only
option is to delete the whole entry and type it again from scratch — and the
original date gets lost in the process, since a new entry always gets today's
date.

**What it would look like:** each row in "Recent spending" already has a
small "×" delete button. I'd add a matching edit ("✎") button next to it.
Clicking it turns that one row into the same small form you use to add an
expense — description, amount, category — pre-filled with the current
values. Hit save and the row updates in place; hit cancel and nothing
changes.

**How it's built:** the app already has `updateCategory` for editing a
category in `useBudget.js` — this is the same pattern, just for a
transaction: a new `updateExpense(transactionId, changes)` function.
`TransactionHistory.jsx` gets a small "which row is being edited right now"
flag so only one row turns into a form at a time.

### 2. Guard against losing data when you delete a category ✅

**The problem today:** in the edit-budget panel, clicking the "×" next to a
category (say "Needs") deletes it *and silently deletes every expense ever
logged under it* — no warning, no undo. If "Needs" has 15 logged expenses,
they're just gone.

**What it would look like:** clicking "×" on a category that has expenses
pops a quick confirmation: *"Needs has 4 expenses totaling $120 — delete
them too?"* Confirming goes through as before; canceling leaves everything
untouched. Deleting an empty category (no expenses logged) stays instant,
no popup, since there's nothing to lose.

**How it's built:** before calling the existing `removeCategory`, check how
many transactions belong to that category (the app already computes
`spentInCategory` this way) and show a confirmation only when that count is
greater than zero.

### 3. Warn when a category is close to or over its limit ✅

**The problem today:** the circular ring in the header tells you the health
of your *overall* budget, but nothing calls out an individual category in
trouble. You could have $400 fine overall while "Wants" alone is blown 3x
over, and the only clue is small red text at the bottom of that one card.

**What it would look like:** each category card gets a small, calm badge
once it crosses 90% spent — "Almost at limit" — before anything's actually
wrong. This makes a struggling category visible while just glancing down the
list, not just when you scroll to it.

**How it's built:** `CategoryCard.jsx` already computes `percentSpent` for
its progress bar — this reuses that same number to decide whether to show
the badge. No new data, just a new bit of UI driven by a number that already
exists.

### 4. Show negative numbers when a category goes over ✅

Added while building this phase, from your feedback: going over a category's
allocation now shows a real negative amount — e.g. spend $500 against a $400
budget and the card reads **"-$100 — over budget"** instead of a vaguer "over
budget" label. The whole card also switches to the same red used elsewhere
for warnings (`clay` in `index.css`), regardless of that category's normal
color — so "Wants" (usually gold) or "Savings" (usually green) both turn red
the moment they go negative, not just "Needs."

---

## Phase 2 — Find things in history

Once you've logged expenses for a few weeks, "Recent spending" becomes a
long, unsorted list with no way to find anything in it. These three additions
fix that. Like Phase 1, they're all changes to what's *shown*, not to how
data is stored — lower risk, easier to build.

### 1. Search by description

**The problem today:** if you want to know "how much have I spent on
coffee this month," you have to scroll and read every row yourself.

**What it would look like:** a small search box above the list. Typing
"coffee" instantly narrows the list to only expenses whose description
contains that word (not case-sensitive).

### 2. Filter by category

**The problem today:** the category cards show a *total* per category, but
there's no way to see the actual list of expenses that make up that total
without mentally cross-referencing dates and amounts yourself.

**What it would look like:** a row of small category filter chips (or a
dropdown) above the history list — click "Wants" and the list shows only
Wants expenses; click "All" to reset.

### 3. Filter and sort by date or amount

**The problem today:** the list is always newest-first with no other option
— you can't pull up "just last week" or see your biggest expenses first.

**What it would look like:** a simple date range (from/to) and a sort
control (Newest, Oldest, Highest amount).

All three of these can be combined (e.g. search "coffee" + category "Wants" +
last 30 days) since they just narrow down the same list step by step.

---

## Phase 3 — Real months

Currently every transaction just piles up forever under one budget — there's
no concept of "this month" vs "last month." This is the biggest structural
change in this plan, so it's sketched at a higher level for now — worth
detailing further once Phase 1/2 are settled.

- [ ] Tag transactions with the month they belong to.
- [ ] Monthly reset: start a fresh spending period without losing history.
- [ ] A simple way to browse a past month read-only.

**Open question for you:** when a new month starts, should unspent category
amounts roll over (carry forward), or does every month start clean at its
allocated amount? This changes how the data is stored, so it's worth
deciding before this phase starts.

## Phase 4 — Insights

- [ ] Spending breakdown chart (by category) — reuse the existing color
      palette (`utils/palette.js`) so it visually matches the category cards.
- [ ] Spending-over-time view, once Phase 3 gives us real month boundaries.
- [ ] Savings goals: a separate tracked goal (target amount + progress),
      distinct from the Savings *category* that already exists.

## Phase 5 — Polish & housekeeping

- [ ] Move the project folder into `Documents/coding/` (started earlier,
      blocked mid-move because this session's shell was still pinned inside
      the folder — needs a fresh session rooted elsewhere, or a manual
      move/delete in Explorer).
- [ ] Export/import a JSON backup — everything lives in `localStorage` only
      right now, so clearing browser data loses the whole budget.
- [ ] Accessibility pass: the health-color ring relies on color alone —
      double-check contrast ratios and consider a redundant cue for
      colorblind users.
- [ ] Mobile viewport check — layout hasn't been tested below ~375px.

---

## Suggested order

Phase 1 → Phase 2 → decide the Phase 3 rollover question → Phase 3 → Phase 4.
Phase 5 items are independent and can slot in whenever.
