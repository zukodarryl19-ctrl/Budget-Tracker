# Budget Tracker — Plan

A phased roadmap for the app. Phases 1–3 are done and merged; Phases 4 and 5
are lighter sketches for later.

## Recently shipped (context, not part of the plan)

- Real months (Phase 3, below): period boundaries anchored to the day you
  first set up your budget, a prev/next period browser (read-only for past
  periods) on Overview and History, a Settings tab holding the editable
  reset day, and a per-category leftover-money decision card (carry
  forward / send to savings / start fresh) when a new period starts.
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

## Phase 2 — Find things in history ✅ done

Once you've logged expenses for a few weeks, "Recent spending" becomes a
long, unsorted list with no way to find anything in it. These additions fix
that — all changes to what's *shown*, not to how data is stored.

### 1. Search by description ✅

Built as a typo-tolerant ("fuzzy") search rather than a plain substring
match, per your request: typing "cofee" (missing a letter) still finds
"Coffee run." It works by checking, word by word, whether a word in the
query is either a direct substring of a word in the description, or at
least 80% similar to it (measured by edit distance — how many single-letter
changes it'd take to turn one word into the other). Lives in
`utils/fuzzySearch.js`, kept dependency-free. The search box sits directly
above "Recent spending," since that's the list it filters.

### 2. Filter by category ✅

Built as a click on the category card itself rather than a separate
dropdown: click "Wants" and the page scrolls straight to "Recent spending"
already filtered to just Wants expenses, with a small removable pill
("Wants ×") showing the active filter. Click the same category again (or
the pill) to clear it.

### 3. Sort by date or amount ✅

A dropdown next to the search box: Newest first (default), Oldest first,
Amount high→low, Amount low→high. A from/to date-range picker was scoped
out for now — sorting covers the common cases with far less UI, and a range
picker can be added later if it turns out to be missed.

All of these combine (e.g. search "coffee" + category "Wants" + sorted by
amount) since they just narrow down the same list step by step.

---

## Phase 3 — Real months ✅ done

Currently every transaction just piles up forever under one budget — there's
no concept of "this month" vs "last month." This is the biggest structural
change in this plan.

### 1. Real month boundaries + a month browser ✅

**The problem today:** transactions just accumulate forever with no sense of
"this month" vs "last month."

**What it looks like:** Overview is scoped to the current period by
default, with prev/next navigation (no visible date — the reset day is
already set in Settings, so a raw date range would just be clutter) to
browse any past period, read-only. History works differently, per
feedback: it's a flat transaction list, not budget math, so instead of
single-period stepping it has a range picker — this period / last 3 / last
6 / all time — and edits/deletes stay available regardless of range,
same as before Phase 3.
No artificial cutoff on how far back history goes — since everything lives
in `localStorage` with no server involved, storage isn't a real constraint, so
history goes back as far as you have data rather than an arbitrary window.

### 2. Monthly reset — anchored to when you actually started ✅

**Revised from the earlier calendar-1st plan, per your feedback:** a fixed
"resets on the 1st" doesn't fit someone who starts using the app on, say,
the 14th — they'd get a 17-day-long first "month," which is confusing.
Instead, the reset day is set automatically from the day-of-month you
started (first time you set up a budget) — start on the 14th, and every
month resets on the 14th from then on, no setup step required.

Editable later from the new Settings tab (below) if you want to move it to
match a payday or bill due date.

### 2a. New: a Settings tab ✅ (reset day only — rest deferred)

A third tab alongside Overview and History. The reset-day setting above now
lives here, editable any time. Other candidates below are still just
sketched, not built:

- **Currency.** Money is currently hard-coded to USD formatting
  (`utils/format.js`) — a real limitation if this is ever used outside the
  US.
- **Export / import a backup.** Already on the Phase 5 list as a standalone
  item — natural to live here instead once Settings exists.
- **Light / dark theme.** Not built at all today; a common settings item if
  you want it eventually.
- **Clear all data.** A deliberate, hard-to-hit-by-accident reset — useful
  for starting over, distinct from the per-category "delete" safeguards
  already built in Phase 1.
- **Manage savings goals**, once the named-goals feature from Phase 4 exists
  — renaming or removing a goal would naturally live here.

None of this needs deciding now — just flagging the shape of it so it's not
lost, same as the savings-goals idea earlier.

### 3. Leftover money — a per-category decision, not an automatic policy ✅

**The idea (yours):** instead of one fixed rule applied silently every
month, the app asks. When it notices a new period has started since you
last opened it, it shows a card on Overview — once for *each* category
that ended last month with money left over (e.g. "Wants: $30 left last
month," "Needs: $60 left last month," shown separately, not lumped
together) — with three choices per category:

- **Carry forward** — adds the leftover to that category's allocation this
  month.
- **Send to savings** — adds the leftover to the Savings category's
  allocation this month instead.
- **Start fresh** — no carryover; the leftover stays visible in last
  month's read-only history but doesn't affect this month.

Not a blocking popup — a dismissible card, so you're never forced to decide
before using the app.

**Implementation note:** "send to savings" needs to increase Savings'
*allocation* for the new month, not create a transaction — transactions
currently only represent spending, and modeling a transfer would complicate
that. For the Savings category's own leftover, "carry forward" and "send to
savings" end up doing the same thing, which is fine — no special-casing
needed, just harmless redundancy in that one case.

## Phase 4 — Insights

- [ ] Spending breakdown chart (by category) — reuse the existing color
      palette (`utils/palette.js`) so it visually matches the category cards.
- [ ] Spending-over-time view, once Phase 3 gives us real month boundaries.
- [ ] **Named savings goals** (explicitly requested — don't drop this):
      right now "Savings" is one lump category, so if you're saving for a
      new phone *and* an emergency fund at the same time, the only way to
      tell them apart is by reading each expense's description (which is
      literally what's happening today — "Emergency Save," "New phone" as
      separate line items under one Savings total, with no rollup per goal).
      The idea is to let a goal have its own name and target amount (e.g.
      "New phone — $60 of $400 saved") and see progress per goal, not just
      one combined Savings number. Bigger question to answer before
      building: is a goal a special kind of category, or a tag that sits on
      top of the existing Savings category? That decision shapes whether
      this is a small addition or a data-model change.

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

Phase 1 → Phase 2 → Phase 3 → Phase 4.
Phase 5 items are independent and can slot in whenever.
