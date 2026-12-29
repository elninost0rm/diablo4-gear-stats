/* Build & Stats tab: build identity, stat-sheet totals, buffs/multipliers, Talisman and data tools. */
(function () {
  'use strict';
  const A = window.D4App, E = A.E, DATA = A.DATA, DEMO = window.D4Demo, $ = A.$, $$ = A.$$, esc = A.esc, escAttr = A.escAttr;

  function resTypeFromKey(k) { return k.replace(/^res/, '').replace(/^./, c => c.toLowerCase()); }
  function totalForStat(key, d) {
    if (key === 'life') return d.defense.life;
    if (E.RES_KEYS.includes(key)) return d.res[resTypeFromKey(key)];
    if (key === 'mainStat') return d.totals.mainStat;
    return d.totals[key];
  }
  function contribRaw(key, d) {
    if (E.RES_KEYS.includes(key)) return E.num(d.gear[key]) + E.num(d.talisman.stats[key]) + E.num(d.gear.resAll) + E.num(d.talisman.stats.resAll);
    return E.num(d.gear[key]) + E.num(d.talisman.stats[key]);
  }
  function contribText(key, d) {
    const cls = d.class;
    if (key === 'life') return E.fmtInt(d.lifeFlat) + ' flat, +' + E.round(d.lifePct, 1) + '%';
    const v = contribRaw(key, d);
    if (Math.abs(v) < 0.001) return '—';
    const meta = E.statMeta(key, cls);
    const sign = v > 0 ? '+' : '';
    if (meta.suffix === '%') return sign + E.round(v, 1) + '%';
    return sign + E.fmtInt(v);
  }
  function statInput(key, d) {
    const cls = d.class, meta = E.statMeta(key, cls);
    const value = totalForStat(key, d);
    const display = ['life', 'armor', 'mainStat', ...E.RES_KEYS].includes(key) ? Math.round(value) : E.round(value, 1);
    const fromWeapon = key === 'weaponDps' && Math.abs(contribRaw(key, d)) > 0.001;
    return '<label class="sheet-stat" title="' + escAttr(fromWeapon ? 'Weapon DPS comes from your equipped weapon(s). Edit it on the Gear tab.' : (meta.hint || meta.label)) + '"><span class="sheet-stat-name">' + esc(meta.label) + '</span>' +
      '<span class="sheet-stat-input"><input type="number" step="' + (meta.step || 1) + '" inputmode="decimal" data-sheet-stat="' + key + '" value="' + escAttr(display) + '"' + (fromWeapon ? ' disabled' : '') + '><span class="suffix">' + esc(meta.suffix || 'flat') + '</span></span>' +
      '<span class="sheet-stat-from">' + (fromWeapon ? 'from equipped weapon: ' : 'from gear + Talisman: ') + esc(contribText(key, d)) + '</span></label>';
  }

  /* ---------- Multipliers ---------- */
  function multEffText(m) {
    const pct = E.num(m.value) * (m.enabled === false ? 0 : E.clamp(E.num(m.uptime), 0, 100)) / 100;
    const bucket = m.bucket === 'crit' ? 'crit bucket' : m.bucket === 'vuln' ? 'vulnerable bucket' : m.bucket === 'elite' ? 'vs elites' : 'global';
    return (pct >= 0 ? '+' : '') + E.round(pct, 1) + '% ' + (m.bucket === 'crit' || m.bucket === 'vuln' ? bucket : '[x] ' + bucket);
  }
  function renderMultiplierRows(S) {
    if (!S.multipliers.length) return '<div class="empty-inline-note muted small">No custom buffs yet. Add aspects, passives, gems, shrine effects or runeword-style buffs here so they enter the DPS index.</div>';
    return S.multipliers.map(m =>
      '<div class="mult-row" data-mult-row="' + escAttr(m.id) + '">' +
        '<label class="check-cell" title="Include this buff"><input type="checkbox" data-mult-field="enabled"' + (m.enabled !== false ? ' checked' : '') + ' aria-label="Enable ' + escAttr(m.name) + '"></label>' +
        '<input class="mult-name" type="text" data-mult-field="name" value="' + escAttr(m.name) + '" aria-label="Buff name">' +
        '<select data-mult-field="bucket" aria-label="Bucket">' + A.BUCKETS.map(b => '<option value="' + b.id + '"' + ((m.bucket || 'global') === b.id ? ' selected' : '') + '>' + b.label + '</option>').join('') + '</select>' +
        '<div class="stat-edit-input"><input type="number" step="0.1" data-mult-field="value" value="' + escAttr(A.fmtNumInput(m.value)) + '" aria-label="Value percent"><span class="suffix">% [x]</span></div>' +
        '<div class="uptime-cell"><input type="range" min="0" max="100" step="5" data-mult-range value="' + Math.round(E.num(m.uptime)) + '" aria-label="Uptime"><input class="tiny-num" type="number" min="0" max="100" step="5" data-mult-field="uptime" value="' + escAttr(A.fmtNumInput(m.uptime)) + '" aria-label="Uptime percent"><span class="suffix">%</span></div>' +
        '<span class="mult-eff" data-mult-eff>' + esc(multEffText(m)) + '</span>' +
        '<button class="icon-btn danger" type="button" data-mult-remove title="Remove buff" aria-label="Remove buff">×</button>' +
      '</div>').join('');
  }

  /* ---------- Talisman ---------- */
  function talMeta(key, cls) {
    if (key === 'lifePct') return { label: 'Maximum Life', suffix: '%' };
    if (key === 'resAll') return { label: 'All Resistances', suffix: '' };
    return E.statMeta(key, cls);
  }
  function fxWhatText(f, cls) {
    if (f.kind === 'mult') {
      const bucket = f.bucket === 'crit' ? 'Crit damage' : f.bucket === 'vuln' ? 'Vulnerable' : f.bucket === 'elite' ? 'Elite damage' : 'Damage';
      return bucket + ' ×' + (1 + f.value / 100).toFixed(2);
    }
    const meta = talMeta(f.stat, cls);
    const v = E.round(f.value, 1);
    return meta.label + ' ' + (v > 0 ? '+' : '') + v.toLocaleString('en-US', { maximumFractionDigits: 1 }) + (meta.suffix === '%' ? '%' : '');
  }
  function fxEffText(f, cls) {
    if (f.kind === 'mult') {
      const eff = E.round(f.effective, 1);
      const bucket = f.bucket === 'crit' ? 'crit bucket' : f.bucket === 'vuln' ? 'vulnerable bucket' : f.bucket === 'elite' ? 'vs elites' : 'global';
      return (eff > 0 ? '+' : '') + eff + '% ' + (f.bucket === 'crit' || f.bucket === 'vuln' ? bucket : '[x] ' + bucket);
    }
    const meta = talMeta(f.stat, cls);
    const eff = E.round(f.effective, 1);
    const showEff = Math.abs(eff) < 0.05 ? 0 : eff;
    return meta.label + ' ' + (showEff > 0 ? '+' : '') + showEff.toLocaleString('en-US', { maximumFractionDigits: 1 }) + (meta.suffix === '%' ? '%' : '');
  }
  function renderTierRow(set, tier, cls) {
    const fxRows = tier.fx.map(f => {
      const overridden = f.up !== f.defaultUp;
      const label = f.kind === 'mult' ? 'Damage multiplier' : talMeta(f.stat, cls).label;
      return '<div class="fx-row"><div class="fx-what"><strong>' + esc(fxWhatText(f, cls)) + '</strong>' + (f.note ? '<span class="fx-note">' + esc(f.note) + '</span>' : '') + '</div>' +
        '<div class="fx-controls"><label class="fx-uptime" title="Effective uptime / stacks for your build"><input type="range" min="0" max="100" step="5" data-tal-uptime data-key="' + escAttr(f.key) + '" data-label="' + escAttr(label) + '" value="' + Math.round(f.up * 100) + '" aria-label="Uptime for ' + escAttr(fxWhatText(f, cls)) + '"><span class="uptime-val">' + Math.round(f.up * 100) + '%</span></label>' +
        '<span class="fx-eff" data-fx-eff="' + escAttr(f.key) + '" data-kind="' + f.kind + '" data-bucket="' + escAttr(f.bucket || '') + '" data-stat="' + escAttr(f.stat || '') + '">' + esc(fxEffText(f, cls)) + '</span>' +
        (overridden ? '<button class="link-btn" type="button" data-tal-reset="' + escAttr(f.key) + '">reset</button>' : '') + '</div></div>';
    }).join('');
    return '<li class="tier ' + (tier.active ? 'active' : '') + '"><div class="tier-head"><span class="tier-badge">' + tier.tier + ' pc' + (tier.effectiveNeed !== tier.tier ? ' <small>@ ' + tier.effectiveNeed + '</small>' : '') + '</span><span class="tier-text">' + esc(tier.text) + '</span></div>' +
      (tier.active && fxRows ? '<div class="fx-list">' + fxRows + '</div>' : '') +
      (tier.active && !fxRows ? '<div class="fx-none">Descriptive only — this tier is active but not auto-modeled. Weigh it yourself or house-rule it in your buffs above.</div>' : '') +
      (!tier.active && tier.fx.length ? '<div class="fx-preview">Will model: ' + tier.fx.map(f => esc(fxWhatText(f, cls))).join(' · ') + '</div>' : '') +
      '</li>';
  }
  function renderSetCard(item, cls) {
    const set = item.set, maxTier = Math.max(...Object.keys(set.bonuses).map(Number));
    const badges = item.tiers.map(t => '<span class="tier-pill ' + (t.active ? 'on' : '') + '">' + t.tier + ' pc</span>').join('');
    return '<details class="set-card' + (item.baseCount > 0 ? ' has-charms' : '') + (item.active ? ' is-active' : '') + '"' + (item.baseCount > 0 ? ' open' : '') + '>' +
      '<summary><div class="set-summary-main"><h4>' + esc(set.name) + '</h4><div class="set-summary-meta"><span class="tag">' + esc(set.category) + '</span>' + badges + '</div></div>' +
      '<span class="set-count-pill' + (item.active ? ' on' : '') + '">' + (item.baseCount > 0 ? (item.count + ' count · ' + (item.activeMax ? 'up to ' + item.activeMax + 'pc' : 'no tier yet')) : 'Not equipped') + '</span></summary>' +
      '<div class="set-body"><div class="set-controls">' +
        '<div class="stepper"><span class="stepper-label">Set charms</span><button type="button" class="step-btn" data-tal-action="dec" data-set="' + escAttr(set.id) + '" aria-label="Remove charm">−</button><strong>' + item.baseCount + '</strong><button type="button" class="step-btn" data-tal-action="inc" data-set="' + escAttr(set.id) + '" aria-label="Add charm">+</button><span class="muted small">max ' + maxTier + '</span></div>' +
        '<div class="stepper"><span class="stepper-label">Horadric jewelry <em>+1 count each</em></span><button type="button" class="step-btn" data-tal-action="jewel-dec" data-set="' + escAttr(set.id) + '" aria-label="Remove Horadric jewelry bonus"' + (item.baseCount === 0 || item.jewelryRaw <= 0 ? ' disabled' : '') + '>−</button><strong>' + item.jewelry + '</strong><button type="button" class="step-btn" data-tal-action="jewel-inc" data-set="' + escAttr(set.id) + '" aria-label="Add Horadric jewelry bonus"' + (item.baseCount === 0 || item.jewelryRaw >= 3 ? ' disabled' : '') + '>+</button><span class="muted small">' + (item.baseCount === 0 ? 'needs a set charm' : 'max 3') + '</span></div>' +
        '<div class="set-count-note">' + (item.baseCount > 0 ? 'Counts as <strong>' + item.count + '</strong> toward set tiers' + (item.jewelry ? ' (' + item.baseCount + ' charm' + (item.baseCount === 1 ? '' : 's') + ' + ' + item.jewelry + ' jewelry)' : '') + '.' : 'Add at least one set charm to activate this set. Horadric jewelry only adds +1 once a charm of the same set is equipped.') + '</div>' +
      '</div><ul class="tier-list">' + item.tiers.map(t => renderTierRow(set, t, cls)).join('') + '</ul></div></details>';
  }
  function renderTalisman(S, d) {
    const cls = d.class, tal = d.talisman;
    const classSets = tal.sets.filter(s => s.set.class !== 'All Classes');
    const genericSets = tal.sets.filter(s => s.set.class === 'All Classes');
    const usedPct = Math.min(100, tal.slots > 0 ? tal.used / tal.slots * 100 : 0);
    return '<section class="card" id="talismanSection"><div class="section-head"><div><div class="eyebrow">Season 16 system</div><h2>Talisman</h2></div><span class="pill ghost">' + esc(tal.seal.name) + ' · ' + tal.slots + ' charm slots</span></div>' +
      '<p class="page-sub">Set charms count toward the 2 / 3 / 5-piece bonuses. Each Horadric jewelry piece adds +1 count to its set (only if you have at least one charm of that set). Active modeled bonuses flow into DPS and EHP automatically; adjust uptime sliders to match your real gameplay.</p>' +
      '<div class="talisman-top">' +
        '<label class="field inline-field"><span>Seal</span><select data-tal-seal>' + DATA.seals.map(s => '<option value="' + s.id + '"' + (s.id === tal.seal.id ? ' selected' : '') + '>' + esc(s.name) + ' — ' + s.slots + ' slots</option>').join('') + '</select></label>' +
        '<label class="check-inline"><input type="checkbox" data-tal-diamond' + (tal.diamondMind ? ' checked' : '') + '><span>Seal of the Diamond Mind <em>(set tiers need 1 fewer charm, minimum 2)</em></span></label>' +
        '<div class="slot-meter"><div class="slot-meter-head"><span>Charms assigned</span><strong class="' + (tal.over ? 'loss' : '') + '">' + tal.used + ' / ' + tal.slots + '</strong></div><div class="mini-bar"><span style="width:' + usedPct.toFixed(1) + '%"></span></div></div>' +
      '</div>' +
      (tal.over ? '<div class="alert alert-warn">You assigned ' + tal.used + ' charms but this seal holds ' + tal.slots + '. Remove ' + (tal.used - tal.slots) + ' charm' + (tal.used - tal.slots === 1 ? '' : 's') + ' or upgrade the seal — the model above still counts everything until you do.</div>' : '<div class="seal-note muted small">' + esc(tal.seal.note) + ' Horadric jewelry does not take a charm slot.</div>') +
      '<h3 class="sub-heading">' + esc(cls.name) + ' sets <span class="muted small">(' + classSets.length + ')</span></h3><div class="set-list">' + classSets.map(s => renderSetCard(s, cls)).join('') + '</div>' +
      '<h3 class="sub-heading">Generic sets <span class="muted small">(All Classes)</span></h3><div class="set-list">' + genericSets.map(s => renderSetCard(s, cls)).join('') + '</div>' +
      '<div class="assumption-note">Talisman values and thresholds are compiled from community references for Season 16 (see Reference). Damage bonuses are modeled as independent [x] multipliers, which is an approximation; conditional tiers use the uptime defaults shown and are editable per effect.</div>' +
    '</section>';
  }

  function setupCard(S, d) {
    const slots = DATA.slots;
    const gearCount = Object.keys(S.gear || {}).length;
    const tal = d.talisman;
    const cal = S.calibration;
    const steps = [
      { label: 'Talisman', done: tal.used > 0 && !tal.over, detail: tal.used ? tal.used + ' of ' + tal.slots + ' charm slots used' : 'No charms set' },
      { label: 'Gear', done: gearCount === slots.length, detail: gearCount + ' of ' + slots.length + ' slots filled' },
      { label: 'Stats sheet', done: !!cal, detail: cal ? (cal.at ? 'Applied ' + new Date(cal.at).toLocaleDateString() : 'Applied') : 'Not applied yet' },
    ];
    const doneCount = steps.filter(s => s.done).length;
    const issues = [];
    if (!cal) {
      issues.push({ tone: 'todo', text: 'Apply your stats sheet after gear and Talisman to calibrate the non-gear baseline.' });
    } else {
      if (!cal.gearSlots) issues.push({ tone: 'warn', text: 'The sheet was applied with no gear entered. Re-apply it now that your gear is in, or totals will double-count.' });
      const newlyFilled = (cal.emptySlots || []).filter(id => S.gear[id]);
      if (newlyFilled.length) issues.push({ tone: 'warn', text: 'Gear was added to slots that were empty when the sheet was applied: ' + newlyFilled.map(id => A.slotLabel(id)).join(', ') + '. If those pieces were already equipped in game at that time, re-apply the sheet; if they are new, ignore this.' });
      if (cal.weaponDps != null && E.num(d.gear.weaponDps) > 0 && Math.abs(cal.weaponDps - E.num(d.gear.weaponDps)) / Math.max(1, cal.weaponDps) > 0.02) {
        issues.push({ tone: 'info', text: 'Sheet weapon damage was ' + E.fmtInt(cal.weaponDps) + ' but your equipped weapon shows ' + E.fmtInt(d.gear.weaponDps) + '. The sheet row is ignored — check the weapon if that looks wrong.' });
      }
    }
    const negative = E.ZERO_STATS.filter(k => E.num(S.baseline[k]) < -0.001);
    if (negative.length) issues.push({ tone: 'warn', text: 'Negative baseline for ' + negative.map(k => A.itemStatLabel(k, d.class)).join(', ') + ' — gear + Talisman exceed the sheet totals. Check those items or re-apply the sheet.' });
    if (tal.over) issues.push({ tone: 'warn', text: 'Talisman is over its seal cap (' + tal.used + '/' + tal.slots + '). Bonuses are still modeled — remove charms or use a bigger seal.' });
    if (!tal.used) issues.push({ tone: 'info', text: 'No Talisman charms set. If you have charms in game, set them before calibrating.' });

    return '<section class="card setup-card"><div class="section-head"><div><div class="eyebrow">Setup</div><h2>Build checklist</h2></div><span class="pill ghost">' + doneCount + ' of ' + steps.length + ' ready</span></div>' +
      '<div class="setup-steps">' + steps.map(s => '<div class="setup-step ' + (s.done ? 'done' : 'todo') + '"><span class="setup-mark" aria-hidden="true">' + (s.done ? '✓' : '·') + '</span><div class="setup-text"><strong>' + esc(s.label) + '</strong><span class="muted small">' + esc(s.detail) + '</span></div></div>').join('') + '</div>' +
      '<div class="setup-issues"><div class="eyebrow">Consistency checks</div>' +
        (issues.length
          ? issues.map(i => '<div class="setup-issue ' + i.tone + '"><span class="setup-issue-dot" aria-hidden="true"></span><span>' + esc(i.text) + '</span></div>').join('')
          : '<div class="setup-issue ok"><span class="setup-issue-dot" aria-hidden="true"></span><span>No consistency problems found. Totals are sheet + gear + Talisman and every comparison uses the same baseline.</span></div>') +
      '</div></section>';
  }

  function renderBuild() {
    const S = A.state, d = A.derived(), cls = d.class;
    const mainOffense = ['weaponDps', 'attackSpeed', 'mainStat', 'critChance', 'critDamage', 'vulnerableDamage', 'overpowerChance', 'overpowerDamage', 'allDamage'];
    const defenseKeys = ['life', 'armor', 'dr', 'dodge', ...E.RES_KEYS, 'cdr', 'resourceCostReduction', 'luckyHit'];
    const typedNonZero = E.DMG_KEYS.some(k => E.num(d.totals[k]) !== 0 || E.num(S.baseline[k]) !== 0);
    const baselineChips = E.ZERO_STATS.filter(k => Math.abs(E.num(S.baseline[k])) > 0.0001 && !(k === 'weaponDps' && E.num(d.gear.weaponDps) > 0)).map(k => '<span class="baseline-chip"><span>' + esc(A.itemStatLabel(k, cls)) + '</span><strong>' + esc(k === 'lifePct' ? E.round(S.baseline[k], 2) + '%' : A.fmtStat(k, S.baseline[k], cls)) + '</strong></span>').join('');

    A.$('#view').innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Character sheet &amp; systems</div><h1>Build &amp; Stats</h1><p class="page-sub">Enter what you know. Editing a total rewrites only the non-gear baseline for that stat, so later gear swaps keep flowing through correctly.</p></div>' +
        '<div class="page-actions"><button class="btn" type="button" data-goto="import">Import stats sheet</button></div></div>' +

      setupCard(S, d) +

      '<section class="card"><div class="section-head"><div><div class="eyebrow">Identity</div><h2>Build setup</h2></div></div>' +
        '<div class="form-grid">' +
          '<label class="field span2"><span>Build name</span><input type="text" maxlength="60" data-build="buildName" value="' + escAttr(S.buildName) + '"></label>' +
          '<label class="field"><span>Class</span><select data-build="classId">' + DATA.classes.map(c => '<option value="' + c.id + '"' + (c.id === S.classId ? ' selected' : '') + '>' + c.name + ' · ' + c.primaryLabel + '</option>').join('') + '</select></label>' +
          '<label class="field"><span>Main damage type</span><select data-build="damageType">' + DATA.damageTypes.map(t => '<option value="' + t.id + '"' + (t.id === S.damageType ? ' selected' : '') + '>' + t.name + '</option>').join('') + '</select></label>' +
          '<label class="field"><span>Level</span><input type="number" value="70" disabled title="Season 16 endgame calculations use level 70."></label>' +
          '<label class="field"><span>Primary stat</span><input type="text" value="' + escAttr(cls.primaryLabel + ' (0.125% damage per point)') + '" disabled></label>' +
          '<label class="field span2"><span>Notes / plan</span><textarea rows="2" data-build="notes" placeholder="Build guide link, paragon plan, next upgrades, rotation reminders…">' + esc(S.notes) + '</textarea></label>' +
        '</div></section>' +

      '<section class="card"><div class="section-head"><div><div class="eyebrow">Character totals</div><h2>Stats sheet</h2></div><span class="pill ghost">Edit totals directly</span></div>' +
        '<p class="page-sub">These are effective totals including gear and Talisman. Type the number you see on your stat sheet; the app subtracts gear + Talisman behind the scenes. Life totals account for +% Maximum Life from gear and Talisman.</p>' +
        '<p class="page-sub">Enter gear and Talisman <em>before</em> a sheet: a sheet imported while gear is missing stores that gear in the baseline, and adding it later double-counts it. Re-apply the sheet after adding gear to re-anchor.</p>' +
        '<div class="sheet-groups"><div><h3 class="sub-heading">Offense</h3><div class="sheet-stat-grid">' + mainOffense.map(k => statInput(k, d)).join('') + '</div>' +
          '<details class="typed-details"' + (typedNonZero ? ' open' : '') + '><summary>Typed damage bonuses <span class="muted small">(' + esc(E.getDamageType(S.damageType).name) + ' is your active type)</span></summary><div class="sheet-stat-grid">' + E.DMG_KEYS.map(k => statInput(k, d)).join('') + '</div></details></div>' +
        '<div><h3 class="sub-heading">Defense &amp; utility</h3><div class="sheet-stat-grid">' + defenseKeys.map(k => statInput(k, d)).join('') + '</div></div></div>' +
        '<details class="baseline-details"><summary>Show non-gear baseline <span class="muted small">(what remains after subtracting current gear + Talisman)</span></summary><div class="baseline-chips">' + (baselineChips || '<span class="muted small">Baseline is all zeroes.</span>') + '</div></details>' +
      '</section>' +

      '<section class="card"><div class="section-head"><div><div class="eyebrow">Damage model inputs</div><h2>Multipliers &amp; buffs</h2></div><button class="btn btn-small" type="button" data-mult-add>+ Add buff</button></div>' +
        '<p class="page-sub">Add <strong>[x]</strong> multipliers from aspects, passives, gems and buffs. Global [x] sources multiply separately; crit and vulnerable bucket multipliers add together inside their bucket. Set uptime to reflect how often the buff is active during your damage window.</p>' +
        '<div class="mult-table"><div class="mult-head"><span></span><span>Buff / source</span><span>Bucket</span><span>Value</span><span>Uptime</span><span>Effective</span><span></span></div>' + renderMultiplierRows(S) + '</div>' +
        '<div class="assumption-note">Rules of thumb: "x% Damage" or "%[x] increased damage" → Global. "Critical Strike Damage Multiplier" → Crit bucket. "Vulnerable Damage Multiplier" → Vulnerable bucket. "+% Damage" (no x) belongs in the Additive pool above, not here.</div>' +
      '</section>' +

      renderTalisman(S, d) +

      '<section class="card data-card"><div class="section-head"><div><div class="eyebrow">Save &amp; transfer</div><h2>Your build data</h2></div></div>' +
        '<p class="page-sub">Everything is stored locally in this browser (localStorage) for privacy. Export a JSON backup before clearing browser data or to move the build to another device.</p>' +
        '<div class="data-actions"><button class="btn" type="button" data-build-action="export-json">Export build JSON</button><button class="btn" type="button" data-build-action="import-json">Import build JSON</button><button class="btn" type="button" data-build-action="load-demo">Load demo build</button><button class="btn btn-ghost danger-text" type="button" data-build-action="start-blank">Start blank build</button></div>' +
      '</section>';

    bindBuild();
  }

  function bindBuild() {
    // Identity fields
    $$('[data-build]').forEach(el => el.addEventListener('change', () => {
      const S = A.state, f = el.dataset.build;
      if (f === 'classId' || f === 'damageType') S[f] = el.value;
      else S[f] = el.value;
      A.commit();
    }));

    // Stats-sheet totals
    $$('[data-sheet-stat]').forEach(el => el.addEventListener('change', () => {
      const key = el.dataset.sheetStat;
      const v = parseFloat(el.value);
      if (!isFinite(v)) { A.toast('Enter a number for ' + key + '.', 'error'); A.renderActive(); return; }
      const next = E.setCharacterTotal(A.state, key, v);
      A.replaceState(next);
    }));

    // Multipliers
    const addBtn = $('[data-mult-add]');
    if (addBtn) addBtn.addEventListener('click', () => {
      A.state.multipliers.push({ id: E.newId('m'), name: 'New buff', bucket: 'global', value: 10, uptime: 100, enabled: true });
      A.commit();
    });
    $$('[data-mult-row]').forEach(row => {
      const id = row.dataset.multRow;
      const getM = () => A.state.multipliers.find(m => m.id === id);
      row.addEventListener('change', e => {
        const el = e.target, m = getM();
        if (!m) return;
        if (el.matches('[data-mult-field]')) {
          const f = el.dataset.multField;
          if (f === 'enabled') m.enabled = el.checked;
          else if (f === 'name' || f === 'bucket') m[f] = el.value;
          else if (f === 'value') m.value = E.num(el.value);
          else if (f === 'uptime') m.uptime = E.clamp(E.num(el.value), 0, 100);
          A.commit();
        }
      });
      row.addEventListener('input', e => {
        const el = e.target, m = getM();
        if (!m || !el.matches('[data-mult-range]')) return;
        m.uptime = E.clamp(E.num(el.value), 0, 100);
        const numInput = row.querySelector('[data-mult-field="uptime"]'), eff = row.querySelector('[data-mult-eff]');
        if (numInput) numInput.value = m.uptime;
        if (eff) eff.textContent = multEffText(m);
        A.updateLive();
      });
      const rm = row.querySelector('[data-mult-remove]');
      if (rm) rm.addEventListener('click', () => { A.state.multipliers = A.state.multipliers.filter(m => m.id !== id); A.commit('Buff removed.'); });
    });

    // Talisman seal controls
    const sealSel = $('[data-tal-seal]');
    if (sealSel) sealSel.addEventListener('change', () => { A.state.talisman.seal = sealSel.value; A.commit(); });
    const diamond = $('[data-tal-diamond]');
    if (diamond) diamond.addEventListener('change', () => { A.state.talisman.diamondMind = diamond.checked; A.commit(); });

    const tsec = $('#talismanSection');
    if (tsec) {
      tsec.addEventListener('click', e => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const S = A.state, t = S.talisman, cls = E.getClass(S.classId);
        if (btn.dataset.talAction && btn.dataset.set) {
          const id = btn.dataset.set;
          const set = DATA.talismanSets.find(s => s.id === id);
          const maxTier = Math.max(...Object.keys(set.bonuses).map(Number));
          let c = Math.floor(E.num(t.charms[id]));
          if (btn.dataset.talAction === 'inc') c = Math.min(maxTier, c + 1);
          else if (btn.dataset.talAction === 'dec') c = Math.max(0, c - 1);
          else if (btn.dataset.talAction === 'jewel-inc') { if (c > 0) t.jewelry[id] = Math.min(3, Math.floor(E.num(t.jewelry[id])) + 1); }
          else if (btn.dataset.talAction === 'jewel-dec') { if (c > 0) t.jewelry[id] = Math.max(0, Math.floor(E.num(t.jewelry[id])) - 1); }
          t.charms[id] = c;
          if (c === 0) delete t.jewelry[id];
          A.commit();
          return;
        }
        if (btn.dataset.talReset) {
          delete t.uptime[btn.dataset.talReset];
          A.commit();
        }
      });
      tsec.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-tal-uptime]')) return;
        const S = A.state, cls = E.getClass(S.classId), key = el.dataset.key;
        const v = E.clamp(E.num(el.value), 0, 100);
        S.talisman.uptime[key] = v / 100;
        const row = el.closest('.fx-row');
        const val = row.querySelector('.uptime-val');
        if (val) val.textContent = v + '%';
        // Recompute the single effect text from engine output so rounding matches the final model.
        const res = E.talismanResult(S);
        let found = null;
        for (const s of res.sets) for (const tr of s.tiers) for (const f of tr.fx) if (f.key === key) found = f;
        const effEl = row.querySelector('[data-fx-eff]');
        if (found && effEl) effEl.textContent = fxEffText(found, cls);
        A.updateLive();
      });
      tsec.addEventListener('change', e => { if (e.target.matches('[data-tal-uptime]')) A.commit(); });
    }

    // Data tools
    $$('[data-build-action]').forEach(btn => btn.addEventListener('click', () => {
      const act = btn.dataset.buildAction;
      if (act === 'export-json') {
        const blob = new Blob([JSON.stringify(A.state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'd4-build-' + (A.state.buildName || 'build').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        A.toast('Build exported as JSON.', 'success');
      } else if (act === 'import-json') {
        const jf = document.getElementById('jsonImportInput'); if (jf) jf.click();
      } else if (act === 'load-demo') {
        if (!window.confirm('Replace the current build with the demo build?')) return;
        A.resetImportDraft('gear'); A.resetGearUi(); A.resetLabUi();
        A.replaceState(DEMO.makeDemoState(), 'Demo build loaded.', 'success');
      } else if (act === 'start-blank') {
        if (!window.confirm('Start a blank build? Export first if you want to keep the current build.')) return;
        A.resetImportDraft('gear'); A.resetGearUi(); A.resetLabUi();
        A.replaceState(DEMO.makeBlankState(), 'Blank build ready. Add your gear and Talisman first, then import the stats sheet last.', 'success');
      }
    }));
  }

  A.registerTab('build', renderBuild);
})();
