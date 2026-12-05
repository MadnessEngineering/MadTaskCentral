# Hearthwork

Tasker projects for the house, not the game. The household counterpart to Ludomancery.

## Hearth Ledger

Life timers: pantry use-by dates, chores, bills and meds, built on the same engine as
Ludomancery's Frost Ledger. It is one HTML page in a Tasker 6.7.9 Scene V2 WebView that talks to
Tasker through the JS bridge. Data is JSON in the global `%HearthLedger`.

- **Tabs:** Pantry, Chores, Bills and Meds (plus Meals, below). Rows are grouped Overdue / Soon / Later, each with a
  category chip and a live countdown, and overdue rows show in red.
- **Done / Used / Paid / Taken:** a repeating item re-arms. Hours and days count from when you
  finish it; months count from the old due day, so a bill paid late is still due on its day. A
  one-off item leaves the ledger.
- **Meals:** a fifth tab with no timer. Each meal keeps when it was last made (up to 30 makes) and
  shows how long ago that was, sorted for picking what to cook next: Due for a turn (gone its usual
  gap, or two weeks when it has none yet), Not made yet, Made lately. Made it / Yesterday / Made on a
  date / Undo last. **Bump** on a suggestion puts it off a week (Put off group, back on a morning);
  taps stack, Undo takes one back, and making the meal ends it. The make history is untouched, so the
  usual gap stays honest. Meals sit in `meals` beside `items`, so they never notify and Import never sees them.
- **Learned chips:** anything you add once comes back as a chip. Tap it to add it again with the
  same shelf life and storage spot, or hold it to tweak the item first.
- **Alerts:** one batched notification when items come due. Quiet hours run 22:00–08:00, and
  anything due then is announced at 08:00. Date-only items fall due at 08:00.

```
python3 HearthLedger/build.py     # writes Hearth_Ledger.prj.xml
node HearthLedger/test.mjs        # smoke test: ledger.js + the real storage/reminder/ack JavaScriptlets
cd ../../mobile/Digitomancy && uv run dgm tasker-sync push "Hearth Ledger" --yes
```
Open it with the **Hearth Ledger Open** task.

**Importing from outside the scene** (e.g. dates read off grocery photos):
```
node HearthLedger/send.mjs batches/2026-11-25-fridge.json --dry LEDGER.json   # preview against a copy
node HearthLedger/send.mjs batches/2026-11-25-fridge.json                     # dgm tasker "Hearth Ledger Import"
```
A batch is `{items:[{tab?, label, use_by: "YYYY-MM-DD" | days, where?, every?, note?}]}`.
Notes record how each date was read and are not sent. Receipt lines can leave out the date and
days: the item then restarts the shelf life and storage spot its chip learned (an undated item
with no chip is refused). An item whose tab, label and due day are
already in the ledger is skipped, so sending the same batch again is safe. `batches/` is
gitignored because it holds copies of the phone ledger.

Sources live in `HearthLedger/`: `scene.html` (UI), `ledger.js` (model, inlined into the page),
`storage.js` (compare-and-set save), `reminder.js` + `ack.js` (notifications), and `build.py`.
`build.py` refuses any `%word` in the page sources, because the bridge WebView would expand it.

### Status
- Verified locally: the build runs and the smoke test passes. The page also renders, adds items
  and re-arms chores in headless Chrome against a mock bridge that runs the real `storage.js`.
- Verified on the phone (2026-11-25, read via `dgm var`): items saved from the scene, and a due chore
  notified; `HearthLedgerSeen` holds its key, which ack only writes after Notify succeeds.
- Verified on the phone (2026-11-25): the Import task added the 12-item fridge batch (read back with
  `dgm var HearthLedger`), the reminder's next wake moved to the earliest new item, and re-sending
  the batch skipped all 12.
- Meals (2026-12-04): smoke test passes and the page adds, logs and groups meals in headless
  Chromium against the mock bridge running the real `storage.js`. Pushed to the phone over USB
  (2026-12-04): Hearth Ledger Open shows the Meals tab and the ledger global came through intact.
- Meal Bump (2026-12-04): smoke test passes (32) and headless Chromium against a mock bridge shows
  Bump stacking 7d → 14d, Undo taking one back, and the saved `skip` landing on 08:00.
  Pushed over USB (2026-12-04): the scene layout in the next auto-backup is byte-identical to the
  build, HearthLedger read back at 3671 chars as before, and Open shows the new Meals hint. The
  Bump button itself is not yet seen on the phone (the one meal was made today, so no suggestion).
- Task/profile ids in build.py match the phone's 2026-11-25 import. `dgm tasker-sync push` deletes and
  re-imports the project, which renumbers them, so copy the new ids in after each push.
