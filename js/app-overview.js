/* Overview tab: headline numbers, transparent breakdowns, gear impact and best available upgrades. */
(function () {
  'use strict';
  const A = window.D4App, E = A.E, $ = A.$, $$ = A.$$, esc = A.esc;

  function deltaHtml(pct) {
    const tone = pct > 0.05 ? 'up' : pct < -0.05 ? 'down' : 'flat';
    return '<span class="delta ' + tone + '">' + E.fmtDeltaPct(pct) + '</span>';
  }
  function verdictBadge(res) {
    const map = { great: 'good', good: 'good', warn: 'warn', bad: 'bad', neutral: 'neutral' };
    return '<span class="verdict ' + (map[res.tone] || 'neutral') + '">' + esc(res.verdict) + '</span>';
  }

  function gearHighlight(title, row, metric) {
    if (!row) return '<div class="hl-card muted-card"><span class="eyebrow">' + title + '</span><p>Equip some gear to see which piece matters most.</p></div>';
    const pct = metric === 'dps' ? row.dpsLossPct : row.ehpLossPct;
    const what = metric === 'dps' ? 'relative DPS' : 'average EHP';
    return '<div class="hl-card"><span class="eyebrow">' + title + '</span><h3>' + esc(row.item.name) + '</h3>' +
      '<p class="hl-meta">' + esc(row.slotName) + ' · ' + A.rarityPill(row.item.rarity) + '</p>' +
      '<p>Removing this piece would cut your <strong>' + what + '</strong> by <strong class="loss">−' + pct.toFixed(1) + '%</strong>.</p></div>';
  }

  function renderOverview() {
    const S = A.state, d = A.derived(), cls = d.class, off = d.offense, def = d.defense;
    const contrib = E.slotContributions(S), ranks = E.rankCandidates(S);
    const typeName = E.getDamageType(S.damageType).name;

    const factors = [
      { label: 'Weapon DPS', factor: off.weaponDps, value: off.weaponDps > 0 ? E.fmtInt(off.weaponDps) : '—', detail: 'Base weapon damage per second' + ((S.gear.mainhand && S.gear.offhand && E.num(S.gear.mainhand.stats.weaponDps) && E.num(S.gear.offhand.stats.weaponDps)) ? ' (dual-wield average)' : '') },
      { label: 'Main stat', factor: off.mainFactor, value: '×' + off.mainFactor.toFixed(3), detail: E.fmtInt(off.mainStat) + ' ' + cls.primaryLabel + ' · +0.125% damage each' },
      { label: 'Additive pool', factor: off.additiveFactor, value: '×' + off.additiveFactor.toFixed(2), detail: 'All Damage ' + E.round(E.num(d.totals.allDamage), 1) + '% + ' + typeName + ' ' + E.round(E.num(d.totals[off.typedKey]), 1) + '% = ' + E.round(off.additivePct, 1) + '%' },
      { label: 'Critical strikes', factor: off.critFactor, value: '×' + off.critFactor.toFixed(2), detail: off.critChance.toFixed(1) + '% chance × ' + off.critDamage.toFixed(1) + '% damage' + (off.critBucket > 0.05 ? ' × (1 + ' + off.critBucket.toFixed(1) + '% bucket)' : '') },
      { label: 'Vulnerable', factor: off.vulnFactor, value: '×' + off.vulnFactor.toFixed(2), detail: off.vulnDamage.toFixed(1) + '% damage × ' + off.vulnUptime.toFixed(0) + '% uptime' + (off.vulnBucket > 0.05 ? ' × (1 + ' + off.vulnBucket.toFixed(1) + '% bucket)' : '') },
      { label: 'Global multipliers', factor: off.globalFactor, value: '×' + off.globalFactor.toFixed(2), detail: off.activeMults.filter(m => (m.bucket === 'global' || !m.bucket) && m.effectivePct > 0.05).length + ' active [x] sources, multiplied separately' },
      { label: 'Elite damage', factor: off.eliteFactor, value: '×' + off.eliteFactor.toFixed(2), detail: 'Separate elite/boss bucket' },
    ];
    const maxF = Math.max(10, ...factors.map(f => f.factor));
    const factorRows = factors.map(f => {
      const w = Math.max(4, Math.min(100, Math.log10(Math.max(1, f.factor)) / Math.log10(maxF) * 100));
      return '<div class="factor-row"><div class="factor-label"><strong>' + f.label + '</strong><span class="factor-value">' + f.value + '</span></div>' +
        '<div class="factor-detail">' + esc(f.detail) + '</div><div class="mini-bar"><span style="width:' + w.toFixed(1) + '%"></span></div></div>';
    }).join('');

    const activeMults = off.activeMults.filter(m => m.effectivePct > 0.05);
    const multChips = activeMults.length ? activeMults.map(m => {
      const kind = m.bucket === 'crit' ? 'Crit bucket' : m.bucket === 'vuln' ? 'Vulnerable bucket' : m.bucket === 'elite' ? 'Elite' : 'Global';
      return '<span class="mult-chip src-' + esc(m.source || 'custom') + '" title="' + esc((m.note || m.name) + ' · ' + kind) + '"><span>' + esc(m.name) + '</span><b>+' + E.round(m.effectivePct, 1) + '%' + (m.bucket === 'crit' || m.bucket === 'vuln' ? ' ' + kind.toLowerCase() : ' [x]') + '</b></span>';
    }).join('') : '<span class="muted small">No active [x] multipliers. Add aspects, buffs and passives in Build &amp; Stats.</span>';

    const maxEhp = Math.max(1, ...E.RES_TYPES.map(rt => def.byType[rt.key].ehp));
    const defRows = E.RES_TYPES.map(rt => {
      const row = def.byType[rt.key], weak = def.weakest && def.weakest.key === rt.key;
      return '<tr class="' + (weak ? 'weak-row' : '') + '"><td><span class="res-dot res-' + rt.key + '"></span>' + rt.label + (weak ? ' <span class="mini-tag warn">Weakest</span>' : '') + '</td>' +
        '<td class="num">' + E.fmtInt(row.resistance) + '</td><td class="num">' + (row.resDR * 100).toFixed(1) + '%</td><td class="num">' + E.fmt(row.ehp) + '</td>' +
        '<td class="bar-col"><div class="mini-bar"><span style="width:' + Math.max(3, row.ehp / maxEhp * 100).toFixed(1) + '%"></span></div></td></tr>';
    }).join('');

    const maxDpsLoss = Math.max(1, ...contrib.rows.map(r => r.dpsLossPct));
    const maxEhpLoss = Math.max(1, ...contrib.rows.map(r => r.ehpLossPct));
    const contribRows = contrib.rows.map(r => '<tr><td><strong>' + esc(r.slotName) + '</strong><div class="muted small">' + esc(r.item.name) + '</div></td>' +
      '<td class="num"><span class="loss">−' + r.dpsLossPct.toFixed(1) + '%</span><div class="mini-bar slim"><span style="width:' + Math.max(2, r.dpsLossPct / maxDpsLoss * 100).toFixed(1) + '%"></span></div></td>' +
      '<td class="num"><span class="loss">−' + r.ehpLossPct.toFixed(1) + '%</span><div class="mini-bar slim"><span style="width:' + Math.max(2, r.ehpLossPct / maxEhpLoss * 100).toFixed(1) + '%"></span></div></td></tr>').join('');

    const opps = ranks.all.filter(r => !r.result.invalid).sort((a, b) => b.result.score - a.result.score).slice(0, 3);
    const oppCards = opps.length ? '<div class="opp-grid">' + opps.map(r => {
      const c = r.candidate, res = r.result;
      return '<div class="opp-card"><div class="opp-top"><strong>' + esc(c.name) + '</strong>' + verdictBadge(res) + '</div>' +
        '<div class="muted small">→ ' + esc(res.slotName) + ' · replaces ' + esc(res.equipped ? res.equipped.name : 'empty slot') + '</div>' +
        '<div class="opp-deltas"><span>DPS ' + deltaHtml(res.dpsPct) + '</span><span>EHP ' + deltaHtml(res.ehpPct) + '</span></div>' +
        '<div class="opp-actions"><button class="btn btn-small btn-primary" type="button" data-equip-bag="' + esc(c.id) + '">Equip</button><button class="btn btn-small" type="button" data-lab-compare="' + esc(c.id) + '">Compare</button></div></div>';
    }).join('') + '</div>' : '<div class="empty-inline"><p class="muted">No candidates in the Upgrade Lab bag yet. Import a tooltip or paste a screenshot to see whether it beats your equipped piece.</p><button class="btn btn-small" type="button" data-goto="import">Import a candidate</button></div>';

    const activeSets = d.talisman.sets.filter(s => s.active);
    const talSummary = activeSets.length ? activeSets.map(s => '<div class="tal-summary"><strong>' + esc(s.set.name) + '</strong><div>' + s.tiers.filter(t => t.active).map(t => '<span class="tier-pill on">' + t.tier + ' pc</span>').join('') + '<span class="muted small">' + (s.count) + ' count' + (s.jewelry ? ' incl. ' + s.jewelry + ' jewelry' : '') + '</span></div></div>').join('') : '<p class="muted">No Talisman set is active. Pick your charms and jewelry in Build &amp; Stats.</p>';

    const dpsZero = off.weaponDps <= 0;
    A.$('#view').innerHTML =
      (S.demo ? '<div class="demo-strip"><span><strong>Demo build loaded.</strong> The numbers below are illustrative so you can explore the dashboard. Replace them with your own screenshots or start blank in Build &amp; Stats.</span></div>' : '') +
      '<section class="hero">' +
        '<div class="hero-main"><div class="eyebrow">' + (S.demo ? 'Demo build' : 'Current build') + ' · ' + DATA_SEASON() + '</div>' +
        '<h1>' + esc(S.buildName) + '</h1>' +
        '<div class="hero-tags"><span class="pill class-pill" style="--cls-color:' + cls.color + '">' + esc(cls.name) + '</span><span class="pill">Level ' + S.level + '</span><span class="pill">' + typeName + ' damage</span><span class="pill">' + E.fmtInt(d.defense.life) + ' Life</span></div>' +
        (S.notes ? '<p class="hero-notes">' + esc(S.notes) + '</p>' : '') + '</div>' +
        '<div class="hero-actions"><button class="btn btn-primary" type="button" data-goto="import">Import screenshot</button><button class="btn" type="button" data-goto="lab">Open Upgrade Lab</button></div>' +
      '</section>' +

      '<section class="kpi-grid">' +
        '<div class="kpi-card primary"><span class="kpi-label">Relative DPS index</span><strong class="kpi-value" id="kpiDps">' + (dpsZero ? '—' : E.fmt(d.dps)) + '</strong><span class="kpi-sub">' + (dpsZero ? 'Needs a Main Hand weapon with weapon DPS.' : 'Weapon DPS × stat × additive × crit × vuln × [x]') + '</span></div>' +
        '<div class="kpi-card"><span class="kpi-label">Average effective HP</span><strong class="kpi-value">' + E.fmt(def.avgEhp) + '</strong><span class="kpi-sub">Weakest: ' + esc(def.weakest.label) + ' (' + (def.weakest.resDR * 100).toFixed(1) + '% res DR)</span></div>' +
        '<div class="kpi-card"><span class="kpi-label">Maximum Life</span><strong class="kpi-value">' + E.fmtInt(def.life) + '</strong><span class="kpi-sub">Armor DR ' + (def.armorDR * 100).toFixed(1) + '% · generic DR ' + def.drPct.toFixed(1) + '%</span></div>' +
        '<div class="kpi-card"><span class="kpi-label">Armor</span><strong class="kpi-value">' + E.fmtInt(def.armor) + '</strong><span class="kpi-sub">' + (def.armorDR * 100).toFixed(1) + '% armor DR · ' + def.dodgePct.toFixed(1) + '% dodge</span></div>' +
      '</section>' +

      '<div class="grid-2">' +
        '<section class="card breakdown-card"><div class="section-head"><div><div class="eyebrow">Damage model</div><h2>Where your damage comes from</h2></div><span class="pill ghost">Relative index</span></div>' +
          '<div class="factor-list">' + factorRows + '</div>' +
          '<div class="formula-line">DPS index = Weapon DPS × Main stat × Additive × Crit × Vulnerable × Global × Elite</div>' +
          '<div class="vuln-control"><label for="vulnUptime"><strong>Vulnerable uptime</strong> <span class="muted small">— how often the target is Vulnerable during your damage window</span></label>' +
            '<div class="range-row"><input type="range" id="vulnUptime" min="0" max="100" step="5" value="' + Math.round(off.vulnUptime) + '"><span class="range-val" id="vulnUptimeVal">' + Math.round(off.vulnUptime) + '%</span></div>' +
            '<div class="muted small" id="vulnFactorText">Vulnerable factor: ×' + off.vulnFactor.toFixed(2) + ' (' + off.vulnDamage.toFixed(1) + '% sheet damage)</div></div>' +
          '<div class="mult-block"><div class="eyebrow">Active [x] multipliers</div><div class="mult-chips">' + multChips + '</div></div>' +
          '<div class="assumption-note">Overpower is tracked on the Build &amp; Stats tab (expected factor ×' + off.overpowerFactor.toFixed(2) + ') but is not multiplied into this main index. DoT builds should treat the index as a rough guide.</div>' +
        '</section>' +
        '<section class="card breakdown-card"><div class="section-head"><div><div class="eyebrow">Defense model</div><h2>Effective HP by damage type</h2></div><span class="pill ghost">Level 70 estimates</span></div>' +
          '<div class="def-summary"><div><span>Armor DR</span><strong>' + (def.armorDR * 100).toFixed(1) + '%</strong></div><div><span>Generic DR</span><strong>' + def.drPct.toFixed(1) + '%</strong></div><div><span>Dodge</span><strong>' + def.dodgePct.toFixed(1) + '%</strong></div><div><span>Weakest EHP</span><strong>' + E.fmt(def.weakest.ehp) + '</strong></div></div>' +
          '<table class="data-table compact"><thead><tr><th>Damage type</th><th class="num">Resist</th><th class="num">Res DR</th><th class="num">EHP</th><th class="bar-col"><span class="sr-only">Relative EHP</span></th></tr></thead><tbody>' + defRows + '</tbody></table>' +
          '<div class="assumption-note">Armor DR = Armor ÷ (Armor × 10/9 + 5,678). Resistance DR ≈ Res ÷ (Res × 10/9 + 2,000). These are level-70 community approximations, not Blizzard formulas.</div>' +
        '</section>' +
      '</div>' +

      '<section class="card">' +
        '<div class="section-head"><div><div class="eyebrow">Gear impact</div><h2>Which pieces carry this build?</h2></div><span class="muted small">Loss if that slot were emptied — everything else held constant.</span></div>' +
        '<div class="hl-grid">' + gearHighlight('Best damage piece', contrib.bestDamage, 'dps') + gearHighlight('Best survivability piece', contrib.bestDefense, 'ehp') + '</div>' +
        (contrib.rows.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Slot / item</th><th class="num">DPS lost if removed</th><th class="num">EHP lost if removed</th></tr></thead><tbody>' + contribRows + '</tbody></table></div>' : '') +
      '</section>' +

      '<div class="grid-2">' +
        '<section class="card"><div class="section-head"><div><div class="eyebrow">Upgrade Lab</div><h2>Best available upgrades</h2></div><button class="btn btn-small" type="button" data-goto="lab">Open lab</button></div>' + oppCards + '</section>' +
        '<section class="card"><div class="section-head"><div><div class="eyebrow">Talisman</div><h2>Active set bonuses</h2></div><button class="btn btn-small" type="button" data-goto="build">Edit Talisman</button></div>' +
          '<div class="tal-summary-list">' + talSummary + '</div>' +
          '<div class="assumption-note">Talisman effects are auto-modeled as separate [x] multipliers where applicable. Conditional effects use editable uptime assumptions — check them in Build &amp; Stats.</div>' +
        '</section>' +
      '</div>';

    bindOverview();
  }

  function DATA_SEASON() { return A.DATA.meta.season + ' · ' + A.DATA.meta.seasonName; }

  function bindOverview() {
    const S = A.state;
    const vuln = A.$('#vulnUptime');
    if (vuln) {
      vuln.addEventListener('input', () => {
        S.model.vulnUptime = Number(vuln.value);
        const d = A.derived();
        const val = A.$('#vulnUptimeVal'), kpi = A.$('#kpiDps'), ft = A.$('#vulnFactorText');
        if (val) val.textContent = Math.round(d.offense.vulnUptime) + '%';
        if (kpi) kpi.textContent = d.dps > 0 ? E.fmt(d.dps) : '—';
        if (ft) ft.textContent = 'Vulnerable factor: ×' + d.offense.vulnFactor.toFixed(2) + ' (' + d.offense.vulnDamage.toFixed(1) + '% sheet damage)';
        A.updateLive();
      });
      vuln.addEventListener('change', () => A.commit());
    }
    A.$$('[data-equip-bag]').forEach(b => b.addEventListener('click', () => {
      const out = E.equipCandidate(A.state, b.dataset.equipBag);
      if (out.state === A.state) A.toast(out.message, 'error');
      else { A.LAB.selectedId = null; A.replaceState(out.state, out.message, 'success'); }
    }));
    A.$$('[data-lab-compare]').forEach(b => b.addEventListener('click', () => {
      A.LAB.selectedId = b.dataset.labCompare;
      A.setTab('lab');
      setTimeout(() => { const el = document.getElementById('liveCompare'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    }));
  }

  A.registerTab('overview', renderOverview);
})();
