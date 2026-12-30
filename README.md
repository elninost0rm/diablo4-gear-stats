# Diablo IV Gear & Stats — Season 16

A personal, browser-only build tracker for **Diablo IV Season 16: Season of Tyrael's Gambit** (patch 3.3.x, live December 1, 2026).

**Live dashboard:** <https://elninost0rm.github.io/diablo4-gear-stats/>

Paste a gear tooltip or character-sheet screenshot, review what OCR found, compare upgrades against what you are actually wearing, and keep the build current as gear changes. The demo build loads on first visit so every screen has something to show.

> Personal fan project. Not affiliated with Blizzard Entertainment. All numbers are relative estimates with visible assumptions — see [Calculation model](#calculation-model).

---

## What it does

| Tab | Purpose |
| --- | --- |
| **Overview** | Relative DPS and average EHP headline cards, offense/defense factor breakdowns, per-slot contributions, and the best damage / survivability upgrades waiting in the bag. |
| **Gear** | All 11 slots (Helm, Chest, Gloves, Pants, Boots, Amulet, Ring 1, Ring 2, Main Hand, Off-Hand, Ranged). Create or edit an item, add/remove affixes, mark the tempered affix and the masterworked/orange bonus, track `[x]` multipliers, aspects, sockets and notes. Replaced or unequipped items go to the Upgrade Lab bag instead of disappearing. |
| **Build & Stats** | Build name/class/notes, damage type, character-sheet totals (type a total and the non-gear baseline is re-solved), custom buffs and multipliers with uptime, and the Talisman planner (seal, set charms, Horadric jewelry, Seal of the Diamond Mind, per-effect uptime overrides). Includes JSON export/import, demo reload and "start blank". |
| **Import Studio** | Paste, drop or choose a screenshot; crop/zoom; preprocess and OCR locally; edit the raw text; parse a gear tooltip or a stats sheet; review and correct every detected stat and multiplier; then equip the item or send it to the bag. Sheet imports are applied as checked totals. |
| **Upgrade Lab** | Ranks every bag candidate by DPS gain and by EHP gain, shows the best damage and best survivability piece, and gives a live side-by-side comparison against the equipped item (stat diff, multipliers, verdict, conflict checks). Candidate editor and one-click equip included. |
| **Season 16 Reference** | Season timeline, new/changed systems, patch 3.3.0/3.3.1 notes, community build snapshot, searchable/filterable compendium of all 45 Talisman sets, the formulas this dashboard uses, and source links. |

Everything is stored in this browser's `localStorage` (`d4gs_state_v1`). Use **Build & Stats → Data tools → Export JSON** for backups or to move a build between devices.

---

## Quick start

### Online

Open <https://elninost0rm.github.io/diablo4-gear-stats/>. Nothing to install.

### Local

Requires Python 3.9+ (standard library only — no pip installs, no Node build step).

- Double-click `start_dashboard.bat`, **or**
- run `python serve.py`, **or**
- run `python serve.py --no-browser --port 8420`.

The dashboard is served at <http://127.0.0.1:8420/>. Opening `index.html` directly from disk mostly works, but the OCR worker is blocked by browser `file://` rules — use the local server or the live site for imports.

Run the calculation/parser regression checks (Node 18+):

```powershell
node tests/engine.test.js
```

---

## Typical workflow

1. **Start from the demo** to see how everything fits, then open **Build & Stats → Data tools → Start a blank build** when you are ready to track your own character.
2. **Set the class and damage type**, then fill in the **Talisman** (seal, set charms, Horadric jewelry). Talisman stats are subtracted from sheet totals like gear, so they must be in place before calibration.
3. **Import your gear.** In **Import Studio**, paste with `Ctrl+V` (works on any tab), drop an image on the dropzone, or choose a file. Crop if needed, then press **Recognize selection** (or paste/edit raw text and press **Parse text**). Fix anything OCR misread, then **Equip** or **Send to Upgrade Lab bag**. Repeat for every equipped piece.
4. **Apply the stats sheet once.** Switch Import Studio to **Stats sheet**, load the image, uncheck rows you do not want, correct values, and apply. The app subtracts your gear + Talisman and stores the rest as the non-gear baseline — this is the calibration step. Do this **after** gear and Talisman, never before.
5. **Compare before you commit.** In **Upgrade Lab**, pick any candidates; the overview and comparison update immediately. For each candidate you get a recommended slot (editable), DPS/EHP deltas, itemized diff and conflicts such as a two-handed weapon against an Off-Hand. **Equip** moves the candidate in and the replaced item to the bag.
6. **Re-apply the sheet when non-gear sources change** (paragon points, levels, skill passives), or if you add a gear piece that was missing during calibration. Gear swaps alone never need a new sheet.
7. **Back up** with **Export JSON** whenever you have made meaningful progress.

Sample inputs live in [`samples/`](samples) and can be tried through the **Import Studio** sample buttons too:

- `samples/sample_gloves_tooltip.png` — synthetic Legendary gloves tooltip
- `samples/sample_stats_sheet.png` — synthetic character stat sheet

---

## How imports combine (read this first)

The dashboard stores your build as **two layers**, not one pile of stats:

| Layer | What it holds | Where it comes from |
| --- | --- | --- |
| **Gear** | Every equipped item's stats, armor, weapon DPS and `[x]` multipliers, plus the Talisman's set bonuses | Gear tooltips, the Gear tab, the Talisman planner |
| **Non-gear baseline** | Everything else the character sheet adds up: base stats, levels, paragon boards and glyphs, skill passives, permanent buffs | Solved automatically when you apply a stats sheet |

A stats sheet is a **total**, not a bonus. When you apply one, the app subtracts the currently equipped gear and Talisman from each checked stat and stores the remainder as the baseline. Totals are then always `baseline + gear + Talisman`, so changing one ring moves the numbers by exactly that ring's delta.

### Recommended order

1. **Set the class and damage type** (Build & Stats).
2. **Enter the Talisman** — seal, set charms and Horadric jewelry. Its stats are subtracted like gear.
3. **Import every equipped gear piece** (Import Studio) or create the items on the Gear tab.
4. **Apply the stats sheet once**, with that gear and Talisman already in place. This calibrates the baseline.

After calibration you only touch gear. Re-apply the sheet when your **non-gear** sources change (new paragon points, levels, skill passives), or if you realize a gear piece was missing when you calibrated.

### Why not import the skill tree and paragon too?

Because the game already did that math for you. The character sheet is Blizzard's own derivation of gear + paragon + skills + buffs, including caps, breakpoints and interactions that would be very hard to reproduce from screenshots. Re-deriving everything from tree/board screenshots would be slower and *less* accurate than reading the total. For upgrade comparisons the baseline cancels out anyway — the dashboard only needs the **gear delta**, which it reads from tooltips.

The trade-off is order: importing a sheet before gear exists stores that gear inside the baseline, and adding the gear later double-counts it. The Import Studio warns before applying a sheet with no gear (or with missing pieces / no Talisman charms), and Weapon DPS never stacks — if a weapon supplies it, the sheet's weapon row is ignored.

### Setup checklist and consistency checks

**Build & Stats → Build checklist** tracks the three setup steps (Talisman, Gear, Stats sheet) and lists real problems it can detect:

- the sheet was applied with no gear entered;
- gear was added to slots that were empty when the sheet was applied (re-apply if those pieces were already equipped in game);
- negative baselines (gear + Talisman exceed the sheet totals);
- a sheet weapon-damage value that disagrees with the equipped weapon;
- Talisman over its seal cap, or no charms set.

When the list is empty, totals are internally consistent: `sheet = baseline + gear + Talisman`, and every comparison uses the same baseline.

### Fair comparisons: masterwork and tempers

Imported tooltips show **current** values, so an equipped item's affixes include its masterwork. A fresh candidate does not. Every item now records two things explicitly:

- **Tempered** - every affix is its own row, so the same stat can appear twice (an innate Life roll and a tempered Life roll, for example). A checkbox on each row marks which one is the tempered bonus (one per item). The value still counts in your build totals, but it is **excluded from upgrade comparisons**, because a candidate you are considering has not been tempered yet.
- **Masterworked** - an item-level checkbox says the values already include masterwork (12/12 = +60% to every affix), and each affix row has an **Orange +25%** checkbox for the affix that got the orange masterwork bonus.

The Upgrade Lab's **Masterwork comparison** control uses those flags:

- **Match the equipped item (default)** - the candidate is brought up to the equipped item's masterwork investment, answering "is this an upgrade at equal investment?"
- **Base items** - masterwork is removed from both sides, answering "which item is better before investment?"
- **As entered** - raw tooltip values.

The parser defaults the 5th affix to "tempered" and leaves masterwork unchecked; correct either with one click in the Gear tab (or in the import preview before equipping). Comparisons are labeled with exactly what was applied.

Duplicate affixes are never merged: adding "Maximum Life" a second time creates a second row, and each row can carry its own value, temper and orange flags. No mental math needed.

## OCR and privacy

- OCR runs **entirely in the browser** using self-hosted [Tesseract.js](https://github.com/naptha/tesseract.js) 6.0.1 (Apache-2.0) with the LSTM core and `tessdata_fast` English model under `vendor/tesseract/`. License texts are included there.
- Screenshots never leave the device. The site makes no analytics or external asset requests while you use it; the only external URLs in the app are the source links on the Reference tab.
- Images are preprocessed on a canvas before recognition: crop → optional upscale → isolate bright text via the max RGB channel → contrast stretch ("Soft contrast") or Otsu threshold ("High contrast / black & white").
- Two OCR layouts are available: **Single text block** (PSM 6, good for item tooltips) and **Sparse text** (PSM 11, helps with two-column stat panels).
- Each screenshot is read **three ways** — standard (PSM 6), sparse text (PSM 11) and high-contrast/binary — and the read that parses into the most usable item is selected automatically. A small **OCR reads** switcher lets you compare the passes and pick another one; the parser runs again on the chosen text.
- Sparse text is usually the best pass for real tooltips: it keeps the item icon out of the title line and stops bullets/gem icons from gluing onto affix values.
- The parser is tuned for real D4 tooltips, not just clean text: decorative small-caps titles (`TUSKHELM ©®F` / `|@RITZ THE` / `MIGHTY` → "Tuskhelm of Joritz the Mighty"), affixes without a leading `+` (`13.1% Cooldown Reduction`), rolls wrapped across lines (`[5.0 -` / `8.0]%`) and lore/flavour text (moved to item notes instead of the power text).
- **Socketed gems are never counted.** Gems sit at the bottom of the tooltip, after the aspect / unique power. They are listed under "Tracked only" as `Socketed gem: …` and only set the item's socket count.
- **The 5th affix defaults to the tempered bonus.** Tempers can be re-rolled, and a candidate you are considering has not been tempered yet, so the marked temper is excluded from every upgrade comparison while still counting in your build totals. If the 5th affix is not the temper, uncheck it and check the right one in the Gear tab.
- OCR is still a first draft. The raw text box is always editable and every parsed stat/value/multiplier can be corrected before anything touches the build; expect to fix a name or a value on some screenshots.

---

## Calculation model

The goal is consistent *relative* comparisons between gear options, not a reproduction of Blizzard's combat code.

### Offense

```
DPS index = Weapon DPS
          × (1 + Main stat × 0.00125)
          × (1 + Additive% / 100)
          × (1 + Crit chance × Crit damage × (1 + Crit bucket))
          × (1 + Vulnerable uptime × Vulnerable damage × (1 + Vulnerable bucket))
          × Π(1 + each Global [x] multiplier × its uptime)
          × (1 + Elite bucket)
```

- `Additive%` = All Damage% + damage bonus for the selected damage type (physical, fire, cold, lightning, poison, shadow or holy).
- Main stat is the class's primary attribute (Strength, Dexterity, Intelligence or Willpower); `allStats` on gear adds to it.
- Crit chance is capped at 100%. Vulnerable uptime is set on the Overview and runs from 0–100%.
- Multipliers are bucketed as `global`, `crit`, `vuln` or `elite`. Global multipliers multiply independently; bucket multipliers add together and amplify that bucket's factor. Values from gear affixes, Talisman effects and custom buffs all flow through the same function.
- Weapon DPS comes from equipped weapons, never from the baseline: Main Hand + Off-Hand are averaged when both have DPS (dual wield), otherwise the first non-zero of Main Hand, Off-Hand, Ranged is used. Base item armor is added separately from armor affixes so it is counted once.
- `Attack Speed`, `Overpower` and `Cooldown Reduction` are tracked and shown but do not change the DPS index. Real damage also depends on skill coefficients, attack speed breakpoints, proc rates, positioning and cooldowns that this model does not simulate.

### Defense

```
Armor DR       = Armor / (Armor × 10/9 + 5678)
Resistance DR  = Resistance / (Resistance × 10/9 + 2000)
EHP (per type) = Life / [(1 − Armor DR) × (1 − Resistance DR) × (1 − Generic DR) × (1 − Dodge)]
Average EHP    = mean EHP across physical, fire, cold, lightning, poison and shadow
```

- Life = (flat life from baseline + gear + Talisman) × (1 + total Life% / 100).
- All Resistances from gear/Talisman are added to each individual resistance.
- Generic DR is clamped to 0–95% and dodge to 0–75%. Armor and resistance constants are level-70 community approximations; caps/penalties from specific content are not modeled.
- Average EHP is the headline defense number; the Overview and Build tabs also call out the weakest resistance type.

### Stats-sheet baseline solving

Baseline means "everything that is not equipped gear or Talisman". When you enter or import a character-sheet total, the engine subtracts current gear + Talisman contributions for that stat and stores the remainder as the baseline. For Life, the baseline is solved after backing out Life% so later Life% changes scale correctly. For resistances, individual imports solve the specific resistance and clear `resAll` double counting. This is why re-importing the same sheet leaves totals unchanged, and why swapping a ring afterwards shows the true delta.

### Talisman approximation

- The 45 sets (8 classes × 5 class sets + 5 All-Class sets) are compiled from the D4 Forge reference: class sets have 2/3/5-piece bonuses; All-Class sets use 2- and/or 3-piece bonuses. Set charms activate at the 2-piece threshold.
- Charm count = set charms + Horadric jewelry (max 3 per set, and only counts if at least one charm of that set is socketed). Each seal provides a number of charm slots: Magic 3, Rare 4, Legendary 5, Ancestral 6, Mythic 6. If the socketed charms exceed the seal's slots, the UI shows an over-cap warning; bonuses remain modeled until you remove charms, so you can see what is at stake.
- Seal of the Diamond Mind lowers each tier threshold by 1, never below 2.
- Set bonus text is translated by hand into stat additions and `[x]` multipliers in `js/data.js`, each with a default uptime. Conditional, stacking, proc or skill-specific effects are simplified into independent multipliers (for example, a 420%[x] conditional bonus is applied as one global multiplier at its default uptime). This is the largest source of error versus the real game — adjust the per-effect uptime sliders, or disable the piece with a 0% uptime, when you know better.
- Percentages marked `[+]` in tooltips are treated as additive stats where they map cleanly to a tracked stat; `[x]` bonuses become multipliers.

---

## Season 16 facts used

Compiled December 29, 2026 from the public sources below. The Reference tab carries the same information plus the full searchable set compendium.

- **Live:** December 1, 2026, 9:30 a.m. PT with patch 3.3.0 (build 74415). Patch 3.3.1 followed December 15; a December 16 hotfix stopped Season 15 runes from dropping and disabled their runewords. No season end date has been announced.
- **New/changed systems:** Reaper Lair dual-boss encounter in Zarbinzet (Corrupted + Fractured Reaper, strong Mythic source); War Plans / Tactics for Eternal and Seasonal (requires *Lord of Hatred*; 200% / 400% / 600% activity and reward chance at 1 / 2 / 3 points; Marks of Wisdom cap 20); Tyrael's Boons (four paths, up to four of six nodes each, 5,000,000 gold per respec point, Trash for Treasure unlocks Greater Temper); Horadric items and Talisman changes; permanently active Helltides (5,000 Cinder cap, no reset).
- **Still around:** Prime Evil Council in Uber Tristram, the Diablo world boss, Moophisto, Legacy Uniques, Annihilus Seal, Hellfire Torch Charm, Waking Nightmares, Cow Island.
- **Patch 3.3.0 balance notes:** no new Aspects or Uniques. Banished Lord's Talisman to 80–100%[x]; Thundergod's Blessing to 300–350%[x]; Messerschmidt's Reaver forced affix now Critical Strike Damage Multiplier; Signet of Pelghain limited to Necromancer/Sorcerer/Rogue; Temerity barrier 8s → 4s; Wendigo Brand kill stack now +1% Armor; Weaken always −15% enemy damage; Aspect of Moonrise up to 60–80%[x].
- **Community meta snapshot (late December 2026, non-authoritative):** Whirlwind Barbarian; Ball Lightning/Meteor/Fireball Sorcerer; Dance of Knives/Flurry Rogue; Trample–Landslide/Pulverize Druid; Shield Charge/Shield of Retribution Paladin; Dread Claws/Umbral Chains/Shadow Apocalypse/Bombardment Warlock; Bone Spear/Blood Wave/minion Necromancer; Quill Volley/Stinger/Vortex Spiritborn.

### Sources

- [Blizzard — Advance the War Against Death in Season of Tyrael's Gambit](https://news.blizzard.com/en-us/article/24316979/advance-the-war-against-death-in-season-of-tyraels-gambit)
- [Blizzard — Diablo IV Patch Notes (3.3.0 / 3.3.1)](https://news.blizzard.com/en-us/article/24316980/diablo-iv-patch-notes)
- [D4 Forge — Talisman / Charms reference](https://d4-forge.com/charms) (source snapshot kept in `tests/sets_source.json`)
- [Maxroll — Damage & Defense guides](https://maxroll.gg/d4/getting-started/damage-guide)
- [D4Guides](https://d4guides.com/) and [ARPGDB](https://arpgdb.com/) (cross-checks)

Season 16 launched December 1, 2026; details can change with hotfixes. Treat the Reference tab as a dated snapshot, not a live patch-notes feed.

---

## Known limitations

- **Relative index, not sheet DPS.** Use it to rank pieces; do not expect the absolute number to match the in-game character sheet.
- **Not a skill simulator.** Attack speed, cooldowns, resources, Overpower, crowd-control, positional/conditional uptime and enemy defenses are outside the DPS formula.
- **Talisman numeric effects are approximations.** See above; patch 3.3.x hotfixes may also adjust wording or values.
- **OCR needs review.** The three-pass reader handles most in-game tooltips, but unusual fonts, transparent backgrounds, overlapping icons or non-English text still produce errors. Crop tightly, switch OCR reads, and correct the text. The decorative item title can lose a letter (`Joritz` → `Oritz`) depending on the pass.
- **Temper detection is positional by default.** The 5th affix line is assumed to be the tempered affix, as tooltips list base affixes first. The per-affix **Tempered** checkbox exists precisely to fix a wrong guess; a tempered `[x]` multiplier is not modeled as a temper yet (only stat affixes are).
- **Class-specific mechanics are generic.** All eight classes use the same damage skeleton with their primary stat; class passives, paragon boards and skill trees are represented only through sheet totals and custom multipliers.
- **Baseline changes are not versioned per item.** Importing a new sheet rewrites the stored baseline for the checked stats; that is intentional (the sheet describes your current character) but worth knowing before comparing old exports.
- **Storage is per browser/device.** Clear site data and you lose the build unless you exported JSON.

---

## Project layout

```
index.html              single-page shell; loads scripts in order
css/styles.css          complete dark theme + responsive layout
js/data.js              classes, slots, stat metadata, seals, 45 Talisman sets with modeled effects, season reference data
js/engine.js            contributions, Talisman logic, offense/defense model, baseline solving, upgrade comparison/equip
js/parser.js            deterministic gear-tooltip and stats-sheet text parsers (+ aspect multiplier suggestions)
js/ocr.js               Tesseract worker setup, image preprocessing, progress
js/demo.js              demo build, blank build, sample gear/weapon/sheet texts
js/app-core.js          state, localStorage, sanitization, shared helpers, tabs, toasts, JSON import, global paste/drop
js/app-overview.js      Overview tab
js/app-gear.js          Gear tab
js/app-build.js         Build & Stats tab
js/app-import.js        Import Studio
js/app-lab.js           Upgrade Lab
js/app-reference.js     Season 16 Reference tab
js/app.js               boot
vendor/tesseract/       self-hosted Tesseract.js 6.0.1 worker, LSTM core, English model and licenses
samples/                synthetic sample screenshots for manual testing
tests/engine.test.js    dependency-free Node regression checks (17 checks, incl. a real OCR tooltip)
tests/sets_source.json  raw D4 Forge set snapshot used to build js/data.js
serve.py                local static server with no-cache headers
start_dashboard.bat     Windows one-click local launcher
```

No frameworks, bundler or build step. Edit a file, refresh the page.

### Updating the Talisman data

Set names, thresholds and bonus text are data-driven in `js/data.js`; modeled effects live in each set's `bonuses[tier].fx` entries (`{ k: 'stat' | 'mult', ... }`). After editing, run `node tests/engine.test.js` and reload the page. Keep the Reference tab text and the README in sync with any wording changes.

---

## Deployment (GitHub Pages)

The repository is static and publishes from `main` at the repository root.

```powershell
git init
git add .
git commit -m "Build Diablo IV Season 16 gear and stats dashboard"
gh repo create elninost0rm/diablo4-gear-stats --public --source . --remote origin --push
```

Then enable Pages for the `main` branch root (done once via the GitHub API or **Settings → Pages**):

```powershell
gh api --method POST repos/elninost0rm/diablo4-gear-stats/pages -f 'source[branch]=main' -f 'source[path]=/'
```

The site publishes at <https://elninost0rm.github.io/diablo4-gear-stats/>. Every push to `main` redeploys automatically. All asset paths are relative (no leading `/`), so the project-page subpath works without configuration.

To update the live dashboard later:

```powershell
git add .
git commit -m "Update build tracker"
git push
```
