/* Upgrade Lab: candidate bag, live comparisons, candidate editor and equip flow. */
(function () {
  'use strict';
  const A = window.D4App, E = A.E, DATA = A.DATA;
  const $ = A.$, $$ = A.$$, esc = A.esc, escAttr = A.escAttr;

  const PCT_KEYS = new Set(['lifePct', 'attackSpeed', 'critChance', 'critDamage', 'vulnerableDamage', 'overpowerChance', 'overpowerDamage', 'allDamage', 'dmgPhysical', 'dmgFire', 'dmgCold', 'dmgLightning', 'dmgPoison', 'dmgShadow', 'dmgHoly', 'dr', 'dodge', 'cdr', 'resourceCostReduction', 'luckyHit']);
  const DIFF_ORDER = ['weaponDps', 'armor', 'mainStat', 'life', 'lifePct', 'allDamage', 'dmgPhysical', 'dmgFire', 'dmgCold', 'dmgLightning', 'dmgPoison', 'dmgShadow', 'dmgHoly', 'critChance', 'critDamage', 'attackSpeed', 'vulnerableDamage', 'overpowerChance', 'overpowerDamage', 'dr', 'dodge', 'resAll', 'resPhysical', 'resFire', 'resCold', 'resLightning', 'resPoison', 'resShadow', 'cdr', 'resourceCostReduction', 'luckyHit'];

  function deltaHtml(pct) {
    const tone = pct > 0.05 ? 'up' : pct < -0.05 ? 'down' : 'flat';
    return '<span class="delta ' + tone + '">' + E.fmtDeltaPct(pct) + '</span>';
  }
  function verdictBadge(res) {
    const map = { great: 'good', good: 'good', warn: 'warn', bad: 'bad', neutral: 'neutral' };
    return '<span class="verdict ' + (map[res.tone] || 'neutral') + '">' + esc(res.verdict) + '</span>';
  }
  function signedPct(v, digits) { const n = E.round(v, digits == null ? 1 : digits); return (n > 0 ? '+' : '') + n.toFixed(digits == null ? 1 : digits) + '%'; }
  function fmtDiff(key, delta, cls) {
    if (Math.abs(delta) < 0.005) return '<span class="diff flat">—</span>';
    let text;
    if (PCT_KEYS.has(key)) text = signedPct(delta, 1);
    else { const n = Math.round(delta); text = (n > 0 ? '+' : '') + n.toLocaleString('en-US'); }
    return '<span class="diff ' + (delta > 0 ? 'up' : 'down') + '">' + text + '</span>';
  }
  function fmtComparable(key, val, cls) {
    if (val == null) return '<span class="muted">—</span>';
    if (PCT_KEYS.has(key)) return E.round(val, 1).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
    return E.fmtInt(val);
  }
  function compareLabel(key, cls) {
    if (key === 'armor') return 'Armor (base + affix)';
    if (key === 'mainStat') return cls.primaryLabel;
    if (key === 'lifePct') return 'Maximum Life %';
    if (key === 'weaponDps') return 'Weapon DPS';
    if (key === 'resAll') return 'All Resistances';
    return A.itemStatLabel(key, cls);
  }

  function selectedCandidate(S) {
    const list = S.candidates || [];
    let c = list.find(x => x.id === A.LAB.selectedId);
    if (!c && list.length) {
      const ranked = E.rankCandidates(S).all;
      c = ranked.length ? ranked[0].candidate : list[0];
      A.LAB.selectedId = c.id;
    }
    if (!c) A.LAB.selectedId = null;
    return c || null;
  }

  function candidateItemHtml(row, S, cls) {
    const c = row.candidate, res = row.result;
    const sel = c.id === A.LAB.selectedId;
    const slotOptions = DATA.slots.map(s => '<option value="' + s.id + '"' + (s.id === res.slot ? ' selected' : '') + '>' + s.name + '</option>').join('');
    return '<div class="cand-item' + (sel ? ' selected' : '') + '" data-cand-card="' + escAttr(c.id) + '" role="button" tabindex="0">' +
      '<div class="cand-item-top"><div class="cand-item-name"><strong class="rarity-text-' + A.rarityClass(c.rarity) + '">' + esc(c.name || 'Unnamed candidate') + '</strong><span class="muted small">' + esc(A.itemKeySummary(c, cls)) + '</span></div>' + verdictBadge(res) + '</div>' +
      '<div class="cand-item-mid"><label class="mini-slot-select" title="Slot this candidate competes for"><span class="muted small">vs</span><select data-cand-slot="' + escAttr(c.id) + '" aria-label="Compare slot for ' + escAttr(c.name) + '">' + slotOptions + '</select></label>' +
      '<div class="cand-deltas"><span>DPS ' + deltaHtml(res.dpsPct) + '</span><span>EHP ' + deltaHtml(res.ehpPct) + '</span></div></div>' +
      (res.invalid ? '<div class="cand-conflict">' + esc(res.conflict) + '</div>' : '') +
      '<div class="cand-item-actions"><button class="btn btn-small ' + (sel ? '' : 'btn-ghost') + '" type="button" data-lab-select="' + escAttr(c.id) + '">' + (sel ? 'Comparing' : 'Compare') + '</button><button class="btn btn-small btn-ghost" type="button" data-lab-dup="' + escAttr(c.id) + '" title="Duplicate candidate">Duplicate</button><button class="icon-btn danger" type="button" data-lab-remove="' + escAttr(c.id) + '" title="Remove from bag" aria-label="Remove ' + escAttr(c.name) + ' from bag">×</button></div>' +
    '</div>';
  }

  function editorHtml(c, cls) {
    const stats = A.sortedStatEntries(c.stats).filter(([k]) => k !== 'weaponDps');
    const optionKeys = A.statAddOptions(cls).filter(o => o.v !== 'weaponDps');
    const slotOptions = DATA.slots.map(s => '<option value="' + s.id + '"' + (s.id === (c.compareSlot || c.slot) ? ' selected' : '') + '>' + s.name + '</option>').join('');
    return '<div class="cand-editor" id="candEditor"><div class="section-head tight"><div><div class="eyebrow">Edit candidate</div><h3>Correct rolls before comparing</h3></div><button class="btn btn-small" type="button" data-lab-editor-toggle>Done editing</button></div>' +
      '<div class="form-grid">' +
        '<label class="field span2"><span>Name</span><input type="text" data-ce="name" value="' + escAttr(c.name || '') + '" maxlength="80"></label>' +
        '<label class="field"><span>Rarity</span><select data-ce="rarity">' + A.RARITIES.map(r => '<option' + (r === c.rarity ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Compare slot</span><select data-ce="compareSlot">' + slotOptions + '</select></label>' +
        '<label class="field"><span>Item Power</span><input type="number" step="1" data-ce="itemPower" value="' + escAttr(A.fmtNumInput(c.itemPower)) + '"></label>' +
        '<label class="field"><span>Base item armor</span><input type="number" step="1" data-ce="armor" value="' + escAttr(A.fmtNumInput(c.armor)) + '"></label>' +
        '<label class="field"><span>Weapon DPS <em>(weapons)</em></span><input type="number" step="1" data-ce-stat="weaponDps" value="' + escAttr(A.fmtNumInput(c.stats.weaponDps || 0)) + '"></label>' +
        '<label class="field"><span>Sockets</span><input type="number" step="1" min="0" max="6" data-ce="sockets" value="' + escAttr(A.fmtNumInput(c.sockets)) + '"></label>' +
        '<label class="field checkbox-field span2"><input type="checkbox" data-ce="twoHanded"' + (c.twoHanded ? ' checked' : '') + '><span>Two-handed weapon <em>(competes for Main Hand)</em></span></label>' +
        '<label class="field checkbox-field span2"><input type="checkbox" data-ce="masterworked"' + (c.masterworked ? ' checked' : '') + '><span>Masterworked <em>(values include masterwork)</em></span></label>' +
      '</div>' +
      '<div class="editor-section"><div class="eyebrow">Affixes</div><div class="cand-stat-grid">' + (stats.length ? stats.map(([k, v]) => {
        const isTempered = c.tempered && c.tempered.key === k;
        const isOrange = c.orange === k;
        return '<div class="cand-stat-field"><span>' + esc(A.itemStatLabel(k, cls)) + '</span><span class="stat-edit-input"><input type="number" step="' + A.itemStatStep(k, cls) + '" data-ce-stat="' + escAttr(k) + '" value="' + escAttr(A.fmtNumInput(v)) + '"><span class="suffix">' + esc(E.statMeta(k, cls).suffix || 'flat') + '</span></span><button class="icon-btn danger" type="button" data-ce-del-stat="' + escAttr(k) + '" title="Remove stat">×</button>' +
          '<span class="stat-flags">' +
            '<span class="stat-flag' + (isTempered ? ' on' : '') + '" title="This affix is the tempered bonus; it is excluded from comparisons"><input type="checkbox" data-ce-tempered="' + escAttr(k) + '"' + (isTempered ? ' checked' : '') + '> Tempered</span>' +
            (isTempered ? '<span class="stat-flag-value"><input type="number" step="1" data-ce-tempered-value="' + escAttr(k) + '" value="' + escAttr(A.fmtNumInput(c.tempered.value)) + '" aria-label="Tempered roll value"><span class="suffix">roll</span></span>' : '') +
            '<span class="stat-flag' + (isOrange ? ' on' : '') + (c.masterworked ? '' : ' disabled') + '" title="Orange +25% masterwork affix"><input type="checkbox" data-ce-orange="' + escAttr(k) + '"' + (isOrange ? ' checked' : '') + (c.masterworked ? '' : ' disabled') + '> Orange +25%</span>' +
          '</span></div>';
      }).join('') : '<span class="muted small">No affixes yet — add one on the right.</span>') + '</div>' +
        '<div class="add-row"><select id="ceAddStat" aria-label="Stat to add">' + optionKeys.map(o => '<option value="' + o.v + '">' + esc(o.l) + '</option>').join('') + '</select><button class="btn btn-small" type="button" data-lab-add-stat>Add affix</button></div></div>' +
      '<div class="editor-section"><div class="eyebrow">Item multipliers</div>' + ((c.multipliers || []).length ? c.multipliers.map((m, i) =>
        '<div class="mult-edit-row"><input type="text" data-ce-mult="name" data-index="' + i + '" value="' + escAttr(m.name || '') + '" aria-label="Multiplier name"><select data-ce-mult="bucket" data-index="' + i + '" aria-label="Multiplier bucket">' + A.BUCKETS.map(b => '<option value="' + b.id + '"' + ((m.bucket || 'global') === b.id ? ' selected' : '') + '>' + b.label + '</option>').join('') + '</select><div class="stat-edit-input"><input type="number" step="0.1" data-ce-mult="value" data-index="' + i + '" value="' + escAttr(A.fmtNumInput(m.value)) + '"><span class="suffix">% [x]</span></div><button class="icon-btn danger" type="button" data-ce-del-mult="' + i + '">×</button></div>').join('') : '<div class="muted small empty-inline-note">None</div>') +
        '<button class="btn btn-small" type="button" data-lab-add-mult>Add multiplier</button></div>' +
      '<div class="editor-section"><label class="field"><span>Aspect name</span><input type="text" data-ce="aspectName" value="' + escAttr(c.aspectName || '') + '"></label><label class="field"><span>Aspect text</span><textarea rows="2" data-ce="aspectText">' + esc(c.aspectText || '') + '</textarea></label></div>' +
    '</div>';
  }

  function kpiCard(label, before, after, deltaPct, fmt) {
    return '<div class="cmp-kpi"><span class="kpi-label">' + label + '</span><div class="cmp-values"><span class="cmp-before">' + fmt(before) + '</span><span class="cmp-arrow">→</span><span class="cmp-after">' + fmt(after) + '</span></div><span class="cmp-delta">' + deltaHtml(deltaPct) + ' change</span></div>';
  }

  function comparePaneHtml(S, c, row, cls) {
    const res = row.result;
    const eqItem = res.equipped;
    // Use the items as they were actually compared (masterwork scaling may apply).
    const eqStats = A.comparableStats(res.display && res.display.equipped || eqItem, cls);
    const caStats = A.comparableStats(res.display && res.display.candidate || c, cls);
    const keySet = new Set([...Object.keys(eqStats), ...Object.keys(caStats)]);
    const keys = Array.from(keySet).sort((a, b) => {
      const ia = DIFF_ORDER.indexOf(a), ib = DIFF_ORDER.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b);
    });
    const diffRows = keys.map(k => {
      const a = eqStats[k], b = caStats[k];
      const hasA = a != null && a !== 0, hasB = b != null && b !== 0;
      if (!hasA && !hasB) return '';
      const delta = E.num(b) - E.num(a);
      const clsRow = delta > 0.005 ? 'gain-row' : delta < -0.005 ? 'lose-row' : '';
      return '<tr class="' + clsRow + '"><td>' + esc(compareLabel(k, cls)) + '</td><td class="num">' + fmtComparable(k, hasA ? a : null, cls) + '</td><td class="num">' + fmtComparable(k, hasB ? b : null, cls) + '</td><td class="num">' + fmtDiff(k, delta, cls) + '</td></tr>';
    }).join('');
    const gains = keys.map(k => ({ k, d: E.num(caStats[k]) - E.num(eqStats[k]) })).filter(x => Math.abs(x.d) > 0.005).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4);
    const gainText = gains.length ? gains.map(g => '<span class="gain-chip ' + (g.d > 0 ? 'up' : 'down') + '">' + esc(compareLabel(g.k, cls)) + ' ' + (PCT_KEYS.has(g.k) ? signedPct(g.d, 1) : ((g.d > 0 ? '+' : '') + E.fmtInt(g.d))) + '</span>').join('') : '<span class="muted small">Itemized stats are identical — the difference comes from weapon DPS, base armor or item multipliers.</span>';

    const eqMults = (eqItem && eqItem.multipliers) || [], caMults = (c && c.multipliers) || [];
    const multBlock = (eqMults.length || caMults.length) ? '<div class="cmp-mults"><div><span class="eyebrow">Equipped multipliers</span>' + (eqMults.length ? eqMults.map(m => '<span class="mult-chip src-gear"><span>' + esc(m.name) + '</span><b>+' + E.round(m.value, 1) + '% [' + esc(m.bucket || 'global') + ']</b></span>').join('') : '<span class="muted small">None</span>') + '</div><div><span class="eyebrow">Candidate multipliers</span>' + (caMults.length ? caMults.map(m => '<span class="mult-chip src-gear"><span>' + esc(m.name) + '</span><b>+' + E.round(m.value, 1) + '% [' + esc(m.bucket || 'global') + ']</b></span>').join('') : '<span class="muted small">None</span>') + '</div></div>' : '';

    return '<div class="compare-head"><div><div class="eyebrow">Live comparison · ' + esc(res.slotName) + '</div><h2>' + esc(c.name || 'Candidate') + '</h2><div class="compare-tags">' + A.rarityPill(c.rarity) + verdictBadge(res) + '<span class="pill ghost">vs ' + esc(eqItem ? eqItem.name : 'Empty slot') + '</span></div></div>' +
        '<div class="compare-actions"><button class="btn btn-small" type="button" data-lab-editor-toggle>' + (A.LAB.editing ? 'Close editor' : 'Edit candidate') + '</button><button class="btn btn-primary" type="button" data-lab-equip="' + escAttr(c.id) + '"' + (res.invalid ? ' disabled' : '') + '>' + (res.invalid ? 'Cannot equip' : 'Equip candidate') + '</button></div></div>' +
      (res.invalid ? '<div class="alert alert-error"><strong>Slot conflict:</strong> ' + esc(res.conflict) + ' Change the compare slot or free the conflicting slot first.</div>' : '') +
      (res.mwBasis === 'equal' && Math.abs(res.mwFactor - 1) > 1e-6
        ? '<div class="assumption-note">Candidate compared at the equipped item\'s masterwork' + (res.equipped && res.equipped.masterworked ? ' (12/12' + (res.equipped.orange ? ', orange +25% on ' + esc(A.itemStatLabel(res.equipped.orange, cls)) : '') + ')' : (res.equipped && E.num(res.equipped.masterwork) > 0 ? ' (rank ' + E.num(res.equipped.masterwork) + ')' : '')) + '. Tempers are excluded from both items.</div>'
        : (res.mwBasis === 'base' ? '<div class="assumption-note">Both items are compared without masterwork. Tempers are excluded from both items.</div>' : '')) +
      (A.LAB.editing ? editorHtml(c, cls) : '') +
      '<div class="cmp-kpi-grid">' +
        kpiCard('Relative DPS', res.current.dps, res.dps, res.dpsPct, v => E.fmt(v)) +
        kpiCard('Average EHP', res.current.ehp, res.ehp, res.ehpPct, v => E.fmt(v)) +
        kpiCard('Maximum Life', res.current.life, res.next.life, res.lifePct, v => E.fmtInt(v)) +
        kpiCard('Armor', res.current.armor, res.next.armor, res.armorPct, v => E.fmtInt(v)) +
      '</div>' +
      '<div class="cmp-summary"><div class="cmp-summary-row"><span class="eyebrow">Biggest itemized changes</span><div class="gain-chips">' + gainText + '</div></div>' +
        '<p class="cmp-verdict-text">' + verdictSentence(res) + '</p></div>' +
      '<div class="cmp-two-col"><div><div class="eyebrow">Stat-by-stat</div><div class="table-wrap"><table class="data-table compact cmp-table"><thead><tr><th>Stat</th><th class="num">Equipped</th><th class="num">Candidate</th><th class="num">Change</th></tr></thead><tbody>' +
        (diffRows || '<tr><td colspan="4" class="muted">Neither item has modeled stats. Use the editor to add affixes.</td></tr>') + '</tbody></table></div>' + multBlock + '</div>' +
        '<div class="cmp-aspects"><div class="aspect-box"><span class="eyebrow">Equipped aspect' + (eqItem && eqItem.aspectName ? ' · ' + esc(eqItem.aspectName) : '') + '</span><p>' + (eqItem && eqItem.aspectText ? esc(eqItem.aspectText) : '<span class="muted">' + (eqItem ? 'No aspect recorded.' : 'Slot is empty.') + '</span>') + '</p></div>' +
          '<div class="aspect-box candidate"><span class="eyebrow">Candidate aspect' + (c.aspectName ? ' · ' + esc(c.aspectName) : '') + '</span><p>' + (c.aspectText ? esc(c.aspectText) : '<span class="muted">No aspect recorded.</span>') + '</p></div>' +
          '<div class="assumption-note">Aspect text is shown for reference and is not auto-counted. Model aspects that multiply damage as buffs in Build &amp; Stats for both sides of a comparison.</div></div></div>' +
      '<div class="compare-foot"><button class="btn btn-ghost danger-text" type="button" data-lab-remove="' + escAttr(c.id) + '">Remove candidate</button><button class="btn btn-ghost" type="button" data-lab-dup="' + escAttr(c.id) + '">Duplicate</button><span class="muted small">Comparison assumes everything else stays the same. Equipping moves the replaced piece into the bag.</span></div>';
  }

  function verdictSentence(res) {
    if (res.invalid) return 'This candidate cannot be equipped in the selected slot.';
    const dp = res.dpsPct, ep = res.ehpPct;
    const dpsTxt = '<strong>' + signedPct(dp) + ' relative DPS</strong>';
    const ehpTxt = '<strong>' + signedPct(ep) + ' average EHP</strong>';
    if (res.verdict === 'Damage upgrade') return 'Equipping this would be a clear damage upgrade: ' + dpsTxt + ' while average EHP changes by ' + ehpTxt + '.';
    if (res.verdict === 'Damage gain, defense loss') return 'This trades defense for offense: ' + dpsTxt + ' but ' + ehpTxt + '. Worth it only if you can spare the survivability.';
    if (res.verdict === 'Survivability upgrade') return 'This is a defensive upgrade: ' + ehpTxt + ' at the cost of ' + dpsTxt + '. A good swap if you are dying too often.';
    if (res.verdict === 'Small upgrade') return 'A marginal upgrade: ' + dpsTxt + ' and ' + ehpTxt + '. Keep it only if the rolls or aspect fit your build better.';
    if (res.verdict === 'Sidegrade') return 'Nearly a wash: ' + dpsTxt + ' and ' + ehpTxt + '. The aspect or a breakpoint outside this model may decide it.';
    if (res.verdict === 'Downgrade') return 'A downgrade on both fronts: ' + dpsTxt + ' and ' + ehpTxt + '. Keep your equipped piece.';
    return 'Not an upgrade: ' + dpsTxt + ' and ' + ehpTxt + '.';
  }

  function emptyPaneHtml(S) {
    return '<div class="empty-result"><div class="empty-slot-icon">' + A.svgIcon('lab', 30) + '</div><h3>No candidate selected</h3><p class="muted">Import a gear tooltip or add a manual candidate. Each candidate is compared live against the item currently equipped in the slot you choose.</p><div class="empty-actions"><button class="btn btn-primary" type="button" data-goto="import">Import candidate screenshot</button><button class="btn" type="button" data-lab-add-manual>Add manual candidate</button></div></div>';
  }

  function renderLab() {
    const S = A.state, cls = E.getClass(S.classId);
    const ranked = E.rankCandidates(S);
    const sel = selectedCandidate(S);
    const selRow = sel ? (ranked.all.find(r => r.candidate.id === sel.id) || { candidate: sel, result: E.compareCandidate(S, sel, sel.compareSlot || sel.slot) }) : null;

    const bestDps = ranked.damage[0], bestEhp = ranked.survival[0];
    const strip = (S.candidates || []).length ? '<div class="lab-best-grid">' +
      '<button type="button" class="lab-best-card" data-lab-select="' + escAttr((bestDps || {}).candidate ? bestDps.candidate.id : '') + '"><span class="eyebrow">Best damage upgrade in bag</span>' + (bestDps ? '<strong>' + esc(bestDps.candidate.name) + '</strong><span>' + deltaHtml(bestDps.result.dpsPct) + ' DPS · ' + deltaHtml(bestDps.result.ehpPct) + ' EHP</span>' : '<span class="muted">No valid candidates</span>') + '</button>' +
      '<button type="button" class="lab-best-card" data-lab-select="' + escAttr((bestEhp || {}).candidate ? bestEhp.candidate.id : '') + '"><span class="eyebrow">Best survivability upgrade in bag</span>' + (bestEhp ? '<strong>' + esc(bestEhp.candidate.name) + '</strong><span>' + deltaHtml(bestEhp.result.ehpPct) + ' EHP · ' + deltaHtml(bestEhp.result.dpsPct) + ' DPS</span>' : '<span class="muted">No valid candidates</span>') + '</button>' +
    '</div>' : '';

    const listHtml = (S.candidates || []).length
      ? ranked.all.map(row => candidateItemHtml(row, S, cls)).join('')
      : '<div class="empty-inline"><p class="muted">Your bag is empty. Import a tooltip screenshot or add a manual candidate to start comparing.</p><div class="empty-actions"><button class="btn btn-primary btn-small" type="button" data-goto="import">Import screenshot</button><button class="btn btn-small" type="button" data-lab-add-manual>Add manual candidate</button></div></div>';

    const mwBasis = (S.model && S.model.mwBasis) || 'equal';
    const basisBar = '<div class="lab-basis"><label class="field inline-field"><span>Masterwork comparison</span><select data-lab-mw>' +
      '<option value="equal"' + (mwBasis === 'equal' ? ' selected' : '') + '>Match the equipped item (equal investment)</option>' +
      '<option value="base"' + (mwBasis === 'base' ? ' selected' : '') + '>Base items (ignore masterwork)</option>' +
      '<option value="entered"' + (mwBasis === 'entered' ? ' selected' : '') + '>As entered</option>' +
      '</select></label><span class="muted small">Tempers are always excluded. Masterwork is estimated at 5% per rank.</span></div>';

    A.$('#view').innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Candidate gear · live what-if</div><h1>Upgrade Lab</h1><p class="page-sub">Every candidate in your bag is scored against your current build. Select one to see exactly what changes — or how much stronger your damage or survivability would be.</p></div>' +
        '<div class="page-actions"><button class="btn" type="button" data-lab-add-manual>+ Manual candidate</button><button class="btn btn-primary" type="button" data-goto="import">Import candidate</button></div></div>' +
      basisBar + strip +
      '<div class="lab-layout">' +
        '<aside class="card lab-bag"><div class="section-head tight"><div><div class="eyebrow">Bag</div><h2>' + (S.candidates || []).length + ' candidate' + ((S.candidates || []).length === 1 ? '' : 's') + '</h2></div><span class="muted small">Sorted by overall score</span></div>' +
          '<div class="cand-list">' + listHtml + '</div></aside>' +
        '<section class="card lab-compare" id="liveCompare">' + (selRow ? comparePaneHtml(S, sel, selRow, cls) : emptyPaneHtml(S)) + '</section>' +
      '</div>';

    bindLab();
  }

  function getCand(id) { return (A.state.candidates || []).find(c => c.id === id); }

  function addManualCandidate() {
    const S = A.state, cls = E.getClass(S.classId);
    const slot = 'chest';
    const it = E.blankItem(slot, 'Legendary');
    it.name = 'New Candidate';
    it.naturalSlot = slot; it.compareSlot = slot; it.armor = 1400; it.sockets = 1;
    it.stats = { [cls.primary]: 160, life: 1200, critChance: 6.5 };
    const c = A.addToBag(it, slot, 'manual');
    A.LAB.selectedId = c.id; A.LAB.editing = true;
    A.commit('Added a manual candidate. Edit its rolls in the Upgrade Lab.', 'success');
  }

  function bindLab() {
    const S = A.state;
    $$('[data-lab-select]').forEach(el => el.addEventListener('click', e => {
      e.stopPropagation();
      if (!el.dataset.labSelect) return;
      A.LAB.selectedId = el.dataset.labSelect; A.LAB.editing = false; A.renderActive();
      const pane = document.getElementById('liveCompare'); if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
    $$('[data-lab-add-manual]').forEach(b => b.addEventListener('click', addManualCandidate));

    const mwSel = $('[data-lab-mw]');
    if (mwSel) mwSel.addEventListener('change', () => {
      A.state.model = A.state.model || {};
      A.state.model.mwBasis = mwSel.value;
      A.commit('Masterwork comparison: ' + mwSel.options[mwSel.selectedIndex].text + '.');
    });

    $$('[data-cand-card]').forEach(card => {
      const pick = e => {
        if (e.target.closest('button, select, a, input')) return;
        const id = card.dataset.candCard;
        if (A.LAB.selectedId === id) return;
        A.LAB.selectedId = id; A.LAB.editing = false; A.renderActive();
      };
      card.addEventListener('click', pick);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    });

    $$('[data-cand-slot]').forEach(sel => {
      sel.addEventListener('click', e => e.stopPropagation());
      sel.addEventListener('change', () => {
        const c = getCand(sel.dataset.candSlot); if (!c) return;
        c.compareSlot = sel.value;
        if (sel.value === 'mainhand' && A.WEAPON_SLOTS.includes(c.naturalSlot || '') && !c.twoHanded) { /* leave as is */ }
        A.LAB.selectedId = c.id; A.commit();
      });
    });

    $$('[data-lab-remove]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const id = b.dataset.labRemove, c = getCand(id); if (!c) return;
      if (!window.confirm('Remove "' + c.name + '" from the Upgrade Lab bag?')) return;
      A.state.candidates = A.state.candidates.filter(x => x.id !== id);
      if (A.LAB.selectedId === id) A.LAB.selectedId = null;
      A.LAB.editing = false;
      A.commit('Removed "' + c.name + '" from the bag.');
    }));

    $$('[data-lab-dup]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const c = getCand(b.dataset.labDup); if (!c) return;
      const copy = A.addToBag(c, c.compareSlot || c.slot, 'bag');
      copy.name = (c.name || 'Candidate') + ' (copy)';
      A.LAB.selectedId = copy.id;
      A.commit('Duplicated candidate.', 'success');
    }));

    $$('[data-lab-equip]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.labEquip;
      const out = E.equipCandidate(A.state, id);
      if (out.state === A.state) { A.toast(out.message, 'error'); return; }
      A.LAB.selectedId = null; A.LAB.editing = false;
      out.state.demo = false;
      A.replaceState(out.state, out.message, 'success');
    }));

    $$('[data-lab-editor-toggle]').forEach(b => b.addEventListener('click', () => {
      A.LAB.editing = !A.LAB.editing; A.renderActive();
    }));

    // Candidate editor events
    const ed = document.getElementById('candEditor');
    if (ed) {
      const c = getCand(A.LAB.selectedId); if (!c) return;
      ed.addEventListener('change', e => {
        const el = e.target, cand = getCand(A.LAB.selectedId); if (!cand) return;
        if (el.matches('[data-ce]')) {
          const f = el.dataset.ce;
          if (f === 'name' || f === 'rarity' || f === 'aspectName' || f === 'aspectText') cand[f] = el.value;
          else if (f === 'compareSlot') {
            cand.compareSlot = el.value;
            if (el.value !== 'mainhand') cand.twoHanded = false;
            A.renderActive(); return;
          } else if (f === 'twoHanded') {
            cand.twoHanded = el.checked;
            if (cand.twoHanded) { cand.compareSlot = 'mainhand'; cand.naturalSlot = 'mainhand'; A.renderActive(); return; }
          } else if (f === 'masterworked') {
            cand.masterworked = el.checked;
            cand.masterwork = el.checked ? 12 : 0;
            if (!el.checked) cand.orange = null;
            A.renderActive(); return;
          } else if (['itemPower', 'armor', 'sockets'].includes(f)) cand[f] = Math.max(0, E.num(el.value));
          A.commit();
        } else if (el.matches('[data-ce-tempered]')) {
          const key = el.dataset.ceTempered;
          if (el.checked) cand.tempered = { key, value: cand.tempered && cand.tempered.key === key ? cand.tempered.value : E.num(cand.stats[key]) };
          else if (cand.tempered && cand.tempered.key === key) cand.tempered = null;
          A.renderActive(); return;
        } else if (el.matches('[data-ce-tempered-value]')) {
          if (!cand.tempered || cand.tempered.key !== el.dataset.ceTemperedValue) return;
          cand.tempered.value = Math.max(0, E.num(el.value));
          A.commit(); return;
        } else if (el.matches('[data-ce-orange]')) {
          const key = el.dataset.ceOrange;
          cand.orange = el.checked ? key : (cand.orange === key ? null : cand.orange);
          A.renderActive(); return;
        } else if (el.matches('[data-ce-stat]')) {
          const k = el.dataset.ceStat, v = parseFloat(el.value);
          if (k === 'weaponDps') { if (!isFinite(v) || v <= 0) delete cand.stats.weaponDps; else cand.stats.weaponDps = v; }
          else cand.stats[k] = isFinite(v) ? v : 0;
          A.commit();
        } else if (el.matches('[data-ce-mult]')) {
          const i = Number(el.dataset.index), f = el.dataset.ceMult;
          if (!cand.multipliers[i]) return;
          if (f === 'value') cand.multipliers[i].value = E.num(el.value); else cand.multipliers[i][f] = el.value;
          A.commit();
        }
      });
      ed.addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        const cand = getCand(A.LAB.selectedId); if (!cand) return;
        if (btn.hasAttribute('data-lab-add-stat')) {
          const sel = document.getElementById('ceAddStat'); if (!sel) return;
          const k = sel.value;
          if (cand.stats[k] == null) cand.stats[k] = k === 'life' || k === 'armor' ? 500 : ['str', 'dex', 'int', 'will'].includes(k) ? 120 : 5;
          A.commit();
        } else if (btn.dataset.ceDelStat) {
          delete cand.stats[btn.dataset.ceDelStat]; A.commit();
        } else if (btn.hasAttribute('data-lab-add-mult')) {
          cand.multipliers = cand.multipliers || [];
          cand.multipliers.push({ name: 'Critical Strike Damage Multiplier', bucket: 'crit', value: 20 });
          A.commit();
        } else if (btn.dataset.ceDelMult != null) {
          cand.multipliers.splice(Number(btn.dataset.ceDelMult), 1); A.commit();
        }
      });
    }
  }

  A.registerTab('lab', renderLab);
})();
