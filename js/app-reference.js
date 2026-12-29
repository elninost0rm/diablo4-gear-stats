/* Season 16 Reference tab: season changes, Talisman compendium, formulas, sources. */
(function () {
  'use strict';
  const A = window.D4App, E = A.E, DATA = A.DATA;
  const $ = A.$, $$ = A.$$, esc = A.esc, escAttr = A.escAttr;

  const SEASON_FACTS = [
    { date: 'Dec 1, 2026', title: 'Season 16 begins', text: 'Season of Tyrael’s Gambit went live at 9:30 a.m. PT with patch 3.3.0 (build 74415). Season 15 has ended.' },
    { date: 'Dec 15, 2026', title: 'Patch 3.3.1', text: 'Bug-fix patch — no major balance or system changes.' },
    { date: 'Dec 16, 2026', title: 'Hotfix', text: 'Season 15 runes stopped dropping and their runewords were disabled.' },
    { date: 'Not announced', title: 'Season end', text: 'Blizzard has not published an end date for Season 16 at the time this reference was compiled (Dec 29, 2026).' },
  ];

  const SYSTEMS = [
    { title: 'Talisman & Horadric items', tag: 'Season 16 core', points: [
      'Equip a Seal (Magic 3, Rare 4, Legendary 5, Ancestral 6 or Mythic 6 charm slots) and fill it with Set Charms.',
      'Class sets have 2-, 3- and 5-piece bonuses; All-Class sets cap at 2- and 3-piece bonuses (Mastery and Dark Pact list only a 2-piece bonus). Set charms activate at the 2-piece threshold.',
      'Horadric jewelry is socketed alongside charms and adds +1 set count to its set — but only when you already have at least one charm of that set.',
      'The Seal of the Diamond Mind makes set tiers require one fewer charm (minimum 2).',
      'Horadric Transmutation turned Horadric gear Legendary → Horadric, and a Horadric item costs 5 Set Charms. The 3-to-1 transmute preserves Horadric only if all three inputs are Horadric.',
    ] },
    { title: 'Reaper Lair', tag: 'New boss activity', points: [
      'A dual boss encounter pairing the Corrupted Reaper and Fractured Reaper in Zarbinzet.',
      'A strong source of Mythic items in Season 16.',
    ] },
    { title: 'War Plans & Tactics', tag: 'Eternal + Seasonal', points: [
      'Requires the Lord of Hatred expansion. Available in both Eternal and Seasonal realms.',
      'Spend Tactics points to steer activity and reward chances: 200% / 400% / 600% at 1 / 2 / 3 points.',
      'Marks of Wisdom are capped at 20.',
    ] },
    { title: 'Tyrael’s Boons', tag: 'Seasonal progression', points: [
      'Four paths, each with up to four of six nodes available.',
      'Respeccing costs 5,000,000 gold per point.',
      'The “Trash for Treasure” node unlocks Greater Temper.',
    ] },
    { title: 'Helltides, forever', tag: 'Open-world change', points: [
      'A Helltide is now always active somewhere in Sanctuary.',
      'Cinders cap at 5,000 and no longer reset between Helltides.',
    ] },
    { title: 'Legacy features staying', tag: 'Still in rotation', points: [
      'Prime Evil Council in Uber Tristram, the Diablo world boss, Moophisto, Legacy Uniques, Annihilus Seal, Hellfire Torch Charm, Waking Nightmares and Cow Island remain available.',
    ] },
  ];

  const PATCH_NOTES = [
    { item: 'Banished Lord’s Talisman', change: 'Critical Strike Damage bonus reduced from 130–150% to 80–100%[x].', tone: 'nerf' },
    { item: 'Thundergod’s Blessing', change: 'Damage bonus increased from 250–300% to 300–350%[x].', tone: 'buff' },
    { item: 'Messerschmidt’s Reaver', change: 'Forced affix changed from Life on Hit to Critical Strike Damage Multiplier.', tone: 'change' },
    { item: 'Signet of Pelghain', change: 'Restricted to Necromancer, Sorcerer and Rogue.', tone: 'nerf' },
    { item: 'Temerity', change: 'Barrier duration reduced from 8 to 4 seconds.', tone: 'nerf' },
    { item: 'Wendigo Brand', change: 'Kill stack now grants +1% Armor.', tone: 'change' },
    { item: 'Weaken', change: 'Now always reduces enemy damage by 15%.', tone: 'buff' },
    { item: 'Aspect of Moonrise', change: 'Maximum bonus raised to 60–80%[x].', tone: 'buff' },
    { item: 'New Aspects / Uniques', change: 'None were added in patch 3.3.0 — the season focuses on systems and Talisman sets.', tone: 'note' },
  ];

  const FORMULAS = [
    { name: 'Relative DPS index', formula: 'Weapon DPS × (1 + Main stat × 0.00125) × (1 + Additive% ÷ 100) × (1 + Crit chance × Crit damage × (1 + Crit bucket)) × (1 + Vulnerable uptime × Vulnerable damage × (1 + Vulnerable bucket)) × Π(Global [x]) × (1 + Elite bucket)' },
    { name: 'Additive pool', formula: 'All Damage% + damage bonus for your selected damage type (physical, fire, cold, lightning, poison, shadow or holy).' },
    { name: 'Crit factor', formula: '1 + Crit Chance × Crit Damage × (1 + Crit-bucket multipliers). Crit chance is capped at 100%.' },
    { name: 'Vulnerable factor', formula: '1 + Vulnerable Uptime × Vulnerable Damage × (1 + Vulnerable-bucket multipliers). Set uptime on the Overview.' },
    { name: 'Armor damage reduction', formula: 'Armor ÷ (Armor × 10/9 + 5,678) — level-70 community approximation.' },
    { name: 'Resistance damage reduction', formula: 'Resistance ÷ (Resistance × 10/9 + 2,000) — level-70 community approximation.' },
    { name: 'Effective HP (per type)', formula: 'Life ÷ [(1 − Armor DR) × (1 − Resistance DR) × (1 − Generic DR) × (1 − Dodge)]. Average EHP is the mean across all six resistance types.' },
  ];

  const SOURCES = [
    { label: 'Blizzard — Advance the War Against Death in Season of Tyrael’s Gambit', url: 'https://news.blizzard.com/en-us/article/24316979/advance-the-war-against-death-in-season-of-tyraels-gambit', note: 'Season overview, start time, core systems' },
    { label: 'Blizzard — Diablo IV Patch Notes (3.3.0 / 3.3.1)', url: 'https://news.blizzard.com/en-us/article/24316980/diablo-iv-patch-notes', note: 'Balance changes, Talisman and system updates' },
    { label: 'D4 Forge — Talisman / Charms reference', url: 'https://d4-forge.com/charms', note: 'Source for the 45 set texts and thresholds compiled in data.js' },
    { label: 'Maxroll — Damage & Defense guides', url: 'https://maxroll.gg/d4/getting-started/damage-guide', note: 'Community explanation of additive vs. [x] multiplier buckets and defense layers' },
    { label: 'D4Guides — Talisman and damage guides', url: 'https://d4guides.com/', note: 'Cross-check for Talisman mechanics' },
    { label: 'ARPGDB — Talisman guide', url: 'https://arpgdb.com/', note: 'Cross-check for Horadric jewelry and Seals' },
  ];

  const META_SNAPSHOT = [
    { cls: 'Barbarian', builds: 'Whirlwind, Mighty Throw / Weapon Mastery variants' },
    { cls: 'Sorcerer', builds: 'Ball Lightning, Meteor, Fireball variants' },
    { cls: 'Rogue', builds: 'Dance of Knives, Flurry / precision variants' },
    { cls: 'Druid', builds: 'Trample / Landslide, Pulverize variants' },
    { cls: 'Paladin', builds: 'Shield Charge, Shield of Retribution variants' },
    { cls: 'Warlock', builds: 'Dread Claws, Umbral Chains, Shadow Apocalypse, Bombardment' },
    { cls: 'Necromancer', builds: 'Bone Spear, Blood Wave, minion variants' },
    { cls: 'Spiritborn', builds: 'Quill Volley, Stinger, Vortex variants' },
  ];

  function fxText(f, cls) {
    if (f.k === 'mult') {
      const bucket = f.bucket === 'crit' ? 'crit dmg bucket' : f.bucket === 'vuln' ? 'vulnerable bucket' : f.bucket === 'elite' ? 'elite [x]' : 'global [x]';
      return '+' + f.v + '% ' + bucket + (f.up !== 1 ? ' @ ' + Math.round(f.up * 100) + '% default uptime' : '') + (f.note ? ' (' + f.note + ')' : '');
    }
    const meta = f.stat === 'lifePct' ? { label: 'Maximum Life', suffix: '%' } : f.stat === 'resAll' ? { label: 'All Resistances', suffix: '' } : E.statMeta(f.stat, cls);
    return '+' + E.round(f.v, 1) + (meta.suffix === '%' ? '%' : '') + ' ' + meta.label + (f.up !== 1 ? ' @ ' + Math.round(f.up * 100) + '% default uptime' : '') + (f.note ? ' (' + f.note + ')' : '');
  }

  function setCard(set) {
    const cls = E.getClass((DATA.classes.find(c => c.name === set.class) || {}).id || 'barbarian');
    const tiers = Object.keys(set.bonuses).sort((a, b) => Number(a) - Number(b)).map(k => {
      const b = set.bonuses[k];
      const fxs = (b.fx || []).map(f => '<span class="modeled-chip">' + esc(fxText(f, cls)) + '</span>').join('');
      return '<div class="ref-tier"><span class="tier-badge">' + k + ' pc</span><div class="ref-tier-body"><p>' + esc(b.text) + '</p>' + (fxs ? '<div class="ref-modeled"><span class="muted small">Auto-modeled:</span>' + fxs + '</div>' : '<div class="ref-modeled"><span class="muted small">Not auto-modeled — weigh it manually.</span></div>') + '</div></div>';
    }).join('');
    const clsId = (DATA.classes.find(c => c.name === set.class) || {}).id || 'all';
    return '<details class="ref-set" data-set-class="' + clsId + '" data-set-text="' + escAttr((set.name + ' ' + Object.values(set.bonuses).map(b => b.text).join(' ')).toLowerCase()) + '"><summary><span class="ref-set-name">' + esc(set.name) + '</span><span class="ref-set-tags"><span class="tag">' + esc(set.class) + '</span><span class="pill ghost">' + esc(set.category) + '</span></span></summary><div class="ref-set-body">' + tiers + '</div></details>';
  }

  function applySetFilter() {
    const cls = A.REF.cls, q = (A.REF.q || '').trim().toLowerCase();
    let shown = 0;
    $$('.ref-set').forEach(el => {
      const okCls = cls === 'all' || el.dataset.setClass === cls || (cls === 'generic' && el.dataset.setClass === 'all');
      const okQ = !q || el.dataset.setText.indexOf(q) >= 0;
      const show = okCls && okQ;
      el.hidden = !show;
      if (show) shown++;
    });
    const c = $('#refSetCount'); if (c) c.textContent = shown + ' of ' + DATA.talismanSets.length + ' sets shown';
    const empty = $('#refSetEmpty'); if (empty) empty.hidden = shown > 0;
  }

  function renderReference() {
    const facts = SEASON_FACTS.map(f => '<div class="timeline-item"><span class="timeline-date">' + esc(f.date) + '</span><div><strong>' + esc(f.title) + '</strong><p class="muted small">' + esc(f.text) + '</p></div></div>').join('');
    const systems = SYSTEMS.map(s => '<article class="system-card"><div class="system-head"><h3>' + esc(s.title) + '</h3><span class="tag accent">' + esc(s.tag) + '</span></div><ul>' + s.points.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul></article>').join('');
    const patch = PATCH_NOTES.map(p => '<tr><td><strong>' + esc(p.item) + '</strong></td><td>' + esc(p.change) + '</td><td><span class="patch-tone ' + p.tone + '">' + (p.tone === 'buff' ? 'Buff' : p.tone === 'nerf' ? 'Nerf' : p.tone === 'change' ? 'Changed' : 'Note') + '</span></td></tr>').join('');
    const formulas = FORMULAS.map(f => '<div class="formula-card"><strong>' + esc(f.name) + '</strong><code>' + esc(f.formula) + '</code></div>').join('');
    const sources = SOURCES.map(s => '<li><a href="' + escAttr(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + '</a><span class="muted small"> — ' + esc(s.note) + '</span></li>').join('');
    const meta = META_SNAPSHOT.map(m => '<tr><td><strong>' + esc(m.cls) + '</strong></td><td>' + esc(m.builds) + '</td></tr>').join('');
    const classOpts = '<option value="all">All classes</option>' + DATA.classes.map(c => '<option value="' + c.id + '"' + (A.REF.cls === c.id ? ' selected' : '') + '>' + c.name + '</option>').join('') + '<option value="generic"' + (A.REF.cls === 'generic' ? ' selected' : '') + '>Generic (All Classes)</option>';
    const setCards = DATA.talismanSets.map(setCard).join('');

    A.$('#view').innerHTML =
      '<div class="page-head"><div><div class="eyebrow">' + esc(DATA.meta.seasonName) + ' · Patch ' + esc(DATA.meta.patch) + '</div><h1>Season 16 Reference</h1><p class="page-sub">What changed in Season of Tyrael’s Gambit, every Talisman set with its modeled effects, the formulas behind the dashboard, and where the data came from.</p></div>' +
        '<div class="page-actions"><span class="pill ghost">Compiled Dec 29, 2026</span></div></div>' +

      '<section class="ref-hero"><div><span class="eyebrow">Season timeline</span><div class="timeline">' + facts + '</div></div>' +
        '<div class="ref-meta-card"><span class="eyebrow">Reference data</span><dl><div><dt>Season</dt><dd>16 — Season of Tyrael’s Gambit</dd></div><div><dt>Patch</dt><dd>3.3.0 (Dec 1) · 3.3.1 (Dec 15) · hotfix (Dec 16)</dd></div><div><dt>Level cap</dt><dd>70</dd></div><div><dt>Talisman sets</dt><dd>' + DATA.talismanSets.length + ' (40 class + 5 generic)</dd></div><div><dt>Classes</dt><dd>' + DATA.classes.length + '</dd></div><div><dt>Data compiled</dt><dd>' + esc(DATA.meta.generated) + '</dd></div></dl></div></section>' +

      '<section><div class="section-head"><div><div class="eyebrow">Systems</div><h2>What’s new or changed in Season 16</h2></div></div><div class="system-grid">' + systems + '</div></section>' +

      '<div class="grid-2 ref-two-col">' +
        '<section class="card"><div class="section-head tight"><div><div class="eyebrow">Patch 3.3.0</div><h2>Balance changes that move numbers</h2></div></div><div class="table-wrap"><table class="data-table compact"><thead><tr><th>Item / system</th><th>Change</th><th>Direction</th></tr></thead><tbody>' + patch + '</tbody></table></div>' +
          '<div class="assumption-note">Summary only — see the official patch notes for the full list. Talisman values in this app reflect the post-3.3.0 set tuning compiled from community references.</div></section>' +
        '<section class="card"><div class="section-head tight"><div><div class="eyebrow">Community snapshot</div><h2>Popular builds — December 2026</h2></div></div><div class="table-wrap"><table class="data-table compact"><thead><tr><th>Class</th><th>Commonly seen builds</th></tr></thead><tbody>' + meta + '</tbody></table></div>' +
          '<div class="assumption-note">Not authoritative and not a tier list. Meta shifts with hotfixes, War Plans targets, gear and player skill; use it only for vocabulary when reading guides.</div></section>' +
      '</div>' +

      '<section class="card ref-talisman"><div class="section-head"><div><div class="eyebrow">Compendium</div><h2>Talisman sets</h2><p class="page-sub">All ' + DATA.talismanSets.length + ' sets with their Season 16 thresholds and bonus text. The “Auto-modeled” chips show how each effect is approximated in the DPS/EHP model — conditional or descriptive text is left for you to judge.</p></div></div>' +
        '<div class="ref-filters"><label class="field inline-field"><span>Class</span><select id="refClass">' + classOpts + '</select></label><label class="field inline-field grow"><span>Search sets or bonus text</span><input type="search" id="refSearch" value="' + escAttr(A.REF.q || '') + '" placeholder="e.g. Whirlwind, Berserking, maximum life, 500%…"></label><span class="muted small" id="refSetCount"></span></div>' +
        '<div class="ref-set-list" id="refSetList">' + setCards + '</div><div class="empty-inline" id="refSetEmpty" hidden><p class="muted">No Talisman sets match that filter.</p></div>' +
      '</section>' +

      '<section class="card"><div class="section-head tight"><div><div class="eyebrow">Transparent math</div><h2>How the dashboard calculates</h2></div><span class="pill ghost">Estimates, not a simulator</span></div><div class="formula-grid">' + formulas + '</div>' +
        '<div class="model-notes"><h3>Modeling assumptions &amp; limitations</h3><ul>' +
          '<li><strong>Relative index, not in-game damage.</strong> Attack Power and tooltip DPS use hidden coefficients and breakpoints. The index is for comparing your own gear and buffs consistently.</li>' +
          '<li><strong>Main stat coefficient:</strong> +0.125% damage per point (×0.00125) for all classes, matching the standard community model. Class-specific weapon/off-hand interactions are not simulated.</li>' +
          '<li><strong>Overpower, DoTs, procs, cooldowns, resource and attack speed breakpoints</strong> are tracked in the sheet totals but are not multiplied into the DPS index. Overpower shows its expected factor (1 + chance × damage) for reference.</li>' +
          '<li><strong>Global [x] multipliers</strong> are multiplied independently. Crit-bucket and Vulnerable-bucket multipliers are treated as additive within their bucket. “Elite damage [x]” uses a separate bucket multiplier.</li>' +
          '<li><strong>Gear stats:</strong> base item armor (the white “1,620 Armor” tooltip line) is added once, while “+Armor” affixes go through the normal affix path. Dual-wield weapon DPS is averaged; a two-handed Main Hand clears the Off-Hand when equipped.</li>' +
          '<li><strong>Talisman effects</strong> are compiled from community references. Numeric effects marked auto-modeled apply at their default uptime; uptime can be changed per effect. Descriptive tiers (cooldown effects, procs, utility) are not simulated. A set bonus that adds a stat already present on gear is summed just like gear.</li>' +
          '<li><strong>Sheet editing:</strong> totals are stored as non-gear baseline + equipped gear + Talisman. Editing or importing a total rewrites only the baseline for that stat, so future gear swaps still flow through.</li>' +
          '<li><strong>Armor and resistance DR</strong> are level-70 approximations and ignore class-specific caps, intelligence bonuses, difficulty penalties and enemy level scaling.</li>' +
          '<li><strong>Special stats</strong> such as +All Stats only count toward your class primary attribute; off-class attributes are ignored.</li>' +
        '</ul></div></section>' +

      '<section class="card"><div class="section-head tight"><div><div class="eyebrow">Provenance</div><h2>Sources</h2></div></div><ul class="source-list">' + sources + '</ul><div class="assumption-note">Talisman set text was compiled from D4 Forge’s charms reference and cross-checked against official patch notes and guides. Blizzard does not publish a public character or gear API; all character data in this dashboard comes from your own screenshots and manual entries and stays in this browser.</div></section>';

    const cs = $('#refClass'); if (cs) { cs.value = A.REF.cls === 'generic' ? 'generic' : A.REF.cls; cs.addEventListener('change', () => { A.REF.cls = cs.value; applySetFilter(); }); }
    const ss = $('#refSearch'); if (ss) ss.addEventListener('input', () => { A.REF.q = ss.value; applySetFilter(); });
    applySetFilter();
  }

  A.registerTab('reference', renderReference);
})();
