/* Gear tab: armory slots and structured item editor. */
(function () {
  'use strict';
  const A = window.D4App, E = A.E, P = A.P, DATA = A.DATA, $ = A.$, $$ = A.$$, esc = A.esc, escAttr = A.escAttr;

  function defaultStatValue(key, cls) {
    if (key === 'weaponDps') return 1000;
    if (['str', 'dex', 'int', 'will'].includes(key)) return 100;
    if (key === 'allStats') return 50;
    if (key === 'life' || key === 'armor') return 500;
    if (['resPhysical', 'resFire', 'resCold', 'resLightning', 'resPoison', 'resShadow'].includes(key)) return 200;
    if (key === 'resAll') return 100;
    if (key === 'lifePct') return 5;
    if (key === 'allDamage' || key.startsWith('dmg')) return 15;
    return 5;
  }

  function statRowsHtml(item, cls) {
    const entries = A.sortedStatEntries(item.stats);
    if (!entries.length) return '<div class="muted small empty-inline-note">No stats yet. Add affixes below or import a tooltip.</div>';
    const temperedKey = item.tempered && item.tempered.key;
    const masterworked = !!item.masterworked;
    return entries.map(([key, value]) => {
      const suffix = E.statMeta(key, cls).suffix;
      const isTempered = temperedKey === key;
      const isOrange = item.orange === key;
      return '<div class="stat-edit-row"><span class="stat-edit-label">' + esc(A.itemStatLabel(key, cls)) + '</span>' +
        '<div class="stat-edit-input"><input type="number" step="' + A.itemStatStep(key, cls) + '" inputmode="decimal" data-stat="' + escAttr(key) + '" value="' + escAttr(A.fmtNumInput(value)) + '" aria-label="' + escAttr(A.itemStatLabel(key, cls)) + '"><span class="suffix">' + esc(suffix || 'flat') + '</span></div>' +
        '<button class="icon-btn danger" type="button" data-remove-stat="' + escAttr(key) + '" title="Remove stat" aria-label="Remove ' + escAttr(A.itemStatLabel(key, cls)) + '">×</button>' +
        '<div class="stat-flags">' +
          '<label class="stat-flag' + (isTempered ? ' on' : '') + '" title="Mark this affix as the tempered bonus. Tempers are left out of upgrade comparisons because a fresh candidate has not been tempered yet."><input type="checkbox" data-stat-tempered="' + escAttr(key) + '"' + (isTempered ? ' checked' : '') + '> Tempered</label>' +
          (isTempered ? '<span class="stat-flag-value"><input type="number" step="1" inputmode="decimal" data-tempered-value="' + escAttr(key) + '" value="' + escAttr(A.fmtNumInput(item.tempered.value)) + '" aria-label="Tempered roll value"><span class="suffix">roll</span></span>' : '') +
          '<label class="stat-flag' + (isOrange ? ' on' : '') + (masterworked ? '' : ' disabled') + '" title="' + (masterworked ? 'Mark this affix as the one that got the orange +25% masterwork bonus.' : 'Enable Masterworked first to mark the orange bonus affix.') + '"><input type="checkbox" data-stat-orange="' + escAttr(key) + '"' + (isOrange ? ' checked' : '') + (masterworked ? '' : ' disabled') + '> Orange +25%</label>' +
        '</div></div>';
    }).join('');
  }

  function multRowsHtml(item) {
    if (!item.multipliers || !item.multipliers.length) return '<div class="muted small empty-inline-note">No item-level [x] multipliers (for example "x% Critical Strike Damage Multiplier").</div>';
    return item.multipliers.map((m, i) =>
      '<div class="mult-edit-row"><input type="text" data-mult-field="name" data-index="' + i + '" value="' + escAttr(m.name || '') + '" aria-label="Multiplier name">' +
      '<select data-mult-field="bucket" data-index="' + i + '" aria-label="Multiplier bucket">' + A.BUCKETS.map(b => '<option value="' + b.id + '"' + ((m.bucket || 'global') === b.id ? ' selected' : '') + '>' + b.label + '</option>').join('') + '</select>' +
      '<div class="stat-edit-input"><input type="number" step="0.1" data-mult-field="value" data-index="' + i + '" value="' + escAttr(A.fmtNumInput(m.value)) + '" aria-label="Multiplier value"><span class="suffix">% [x]</span></div>' +
      '<button class="icon-btn danger" type="button" data-remove-mult="' + i + '" title="Remove multiplier">×</button></div>').join('');
  }

  function renderItemEditor(item, slotId) {
    const cls = E.getClass(A.state.classId);
    const slot = E.getSlot(slotId) || { id: slotId, name: slotId, icon: '◈' };
    const options = A.statAddOptions(cls);
    const suggestions = P.suggestAspectMultipliers(item.aspectText);
    return '<form class="item-editor" id="itemEditor" autocomplete="off" onsubmit="return false">' +
      '<div class="editor-head"><div><div class="eyebrow">Equipped · ' + esc(slot.name) + '</div><h2 class="editable-title">' + esc(item.name) + '</h2><div class="editor-head-tags">' + A.rarityPill(item.rarity) + '<span class="pill ghost">' + (item.itemPower ? 'Item Power ' + E.fmtInt(item.itemPower) : 'No item power') + '</span>' + (item.twoHanded ? '<span class="pill ghost">Two-handed</span>' : '') + '</div></div>' +
        '<div class="editor-head-actions"><button class="btn btn-small" type="button" data-action="copy-to-bag">Copy to bag</button></div></div>' +
      '<div class="form-grid">' +
        '<label class="field span2"><span>Item name</span><input type="text" data-field="name" value="' + escAttr(item.name) + '" maxlength="80"></label>' +
        '<label class="field"><span>Rarity</span><select data-field="rarity">' + A.RARITIES.map(r => '<option' + (r === item.rarity ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Slot</span><select data-field="slot">' + DATA.slots.map(s => '<option value="' + s.id + '"' + (s.id === slotId ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Item Power</span><input type="number" step="1" data-field="itemPower" value="' + escAttr(A.fmtNumInput(item.itemPower)) + '"></label>' +
        '<label class="field"><span>Base item armor</span><input type="number" step="1" data-field="armor" value="' + escAttr(A.fmtNumInput(item.armor)) + '"></label>' +
        '<label class="field checkbox-field span2"><input type="checkbox" data-field="masterworked"' + (item.masterworked ? ' checked' : '') + '><span>Masterworked <em>(these values already include masterwork; mark the orange +25% affix below)</em></span></label>' +
        '<label class="field"><span>Sockets</span><input type="number" step="1" min="0" max="6" data-field="sockets" value="' + escAttr(A.fmtNumInput(item.sockets)) + '"></label>' +
        (slotId === 'mainhand' ? '<label class="field checkbox-field"><input type="checkbox" data-field="twoHanded"' + (item.twoHanded ? ' checked' : '') + '><span>Two-handed weapon <em>(moves Off-Hand to bag when equipped)</em></span></label>' : '') +
      '</div>' +
      '<section class="editor-section"><div class="section-head tight"><h3>Affixes &amp; stats</h3><span class="muted small">Enter the actual roll values, not the ranges.</span></div>' +
        '<div class="stat-edit-list">' + statRowsHtml(item, cls) + '</div>' +
        '<div class="add-row"><select id="addStatSelect" aria-label="Stat to add">' + options.map(o => '<option value="' + o.v + '">' + esc(o.l) + '</option>').join('') + '</select><button class="btn btn-small" type="button" data-action="add-stat">Add stat</button></div>' +
      '</section>' +
      '<section class="editor-section"><div class="section-head tight"><h3>Item multipliers</h3><span class="muted small">Separate [x] rolls such as Critical Strike Damage Multiplier.</span></div>' +
        '<div class="mult-edit-list">' + multRowsHtml(item) + '</div>' +
        '<button class="btn btn-small" type="button" data-action="add-mult">Add multiplier</button>' +
      '</section>' +
      '<section class="editor-section"><div class="section-head tight"><h3>Aspect / unique power</h3><span class="muted small">Kept for reference and comparison; not auto-counted as a buff.</span></div>' +
        '<label class="field"><span>Aspect name</span><input type="text" data-field="aspectName" value="' + escAttr(item.aspectName || '') + '" placeholder="e.g. Aspect of the Dire Whirlwind"></label>' +
        '<label class="field"><span>Aspect text</span><textarea rows="3" data-field="aspectText" placeholder="Paste the power text here for reference and quick multiplier modeling.">' + esc(item.aspectText || '') + '</textarea></label>' +
        (suggestions.length ? '<div class="suggestion-row"><span class="muted small">Quick-model from aspect text:</span>' + suggestions.map((s, i) => '<button class="btn btn-ghost btn-small" type="button" data-add-aspect-mult="' + i + '">+ ' + s.value + '% [x] → buffs (' + s.bucket + ')</button>').join('') + '</div>' : '') +
        (item.otherStats && item.otherStats.length ? '<div class="other-stats"><span class="eyebrow">Tracked only - not counted</span>' + item.otherStats.map((o, i) => '<div class="other-stat-row"><span>' + esc(o.text) + '</span><button class="icon-btn danger" type="button" data-remove-other="' + i + '" title="Remove line">×</button></div>').join('') + '</div>' : '') +
      '</section>' +
      '<div class="editor-footer"><button class="btn btn-ghost" type="button" data-action="unequip">Move to bag</button><button class="btn btn-ghost danger-text" type="button" data-action="delete-item">Delete item</button><span class="muted small">Changes save automatically and flow into every comparison.</span></div>' +
    '</form>';
  }

  function renderEmptySlot(slotId) {
    const slot = E.getSlot(slotId) || { name: slotId, icon: '◈' };
    let warning = '';
    if (slotId === 'offhand' && A.state.gear.mainhand && A.state.gear.mainhand.twoHanded) warning = '<p class="assumption-note">Your Main Hand is two-handed. Adding an Off-Hand item will move it to the Upgrade Lab bag.</p>';
    return '<div class="empty-slot-panel"><div class="empty-slot-icon">' + slot.icon + '</div><h3>' + esc(slot.name) + ' is empty</h3><p class="muted">Create the item manually, or paste a tooltip screenshot and let OCR fill in the rolls.</p><div class="empty-actions"><button class="btn btn-primary" type="button" data-action="create-item">Create item manually</button><button class="btn" type="button" data-goto="import">Import from screenshot</button></div>' + warning + '</div>';
  }

  function renderGear() {
    const S = A.state, cls = E.getClass(S.classId);
    let sel = A.GEAR.selectedSlot;
    if (!E.getSlot(sel)) sel = DATA.slots[0].id;
    A.GEAR.selectedSlot = sel;
    const cards = DATA.slots.map(slot => {
      const it = S.gear[slot.id];
      const selected = slot.id === sel;
      if (!it) return '<button type="button" class="slot-card empty' + (selected ? ' selected' : '') + '" data-slot="' + slot.id + '"><span class="slot-ic">' + slot.icon + '</span><span class="slot-info"><span class="slot-name">' + slot.name + '</span><span class="slot-empty-text">Empty slot</span></span></button>';
      return '<button type="button" class="slot-card rarity-edge-' + A.rarityClass(it.rarity) + (selected ? ' selected' : '') + '" data-slot="' + slot.id + '"><span class="slot-ic">' + slot.icon + '</span><span class="slot-info"><span class="slot-name">' + slot.name + '</span><span class="slot-item rarity-text-' + A.rarityClass(it.rarity) + '">' + esc(it.name) + '</span><span class="slot-meta">' + (it.itemPower ? 'IP ' + E.fmtInt(it.itemPower) + ' · ' : '') + esc(A.itemKeySummary(it, cls)) + '</span></span></button>';
    }).join('');
    const item = S.gear[sel];
    A.$('#view').innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Armory</div><h1>Gear</h1><p class="page-sub">Click a slot to edit its rolls. Mark which affix is tempered and whether the values include masterwork (plus the orange +25% affix) so upgrade comparisons stay fair.</p></div>' +
        '<div class="page-actions"><span class="slot-count">' + Object.keys(S.gear).length + ' / ' + DATA.slots.length + ' slots filled</span><button class="btn" type="button" data-goto="import">Import screenshot</button><button class="btn btn-primary" type="button" data-goto="lab">Compare candidates</button></div></div>' +
      '<div class="gear-layout"><aside class="card slot-list"><div class="section-head tight"><h2>Equipment</h2><span class="muted small">' + esc(cls.name) + ' · Level ' + S.level + '</span></div><div class="slot-grid">' + cards + '</div></aside>' +
      '<section class="card item-editor-card" id="itemEditorCard">' + (item ? renderItemEditor(item, sel) : renderEmptySlot(sel)) + '</section></div>';
    bindGear();
  }

  function moveItemToSlot(from, target) {
    const S = A.state, item = S.gear[from];
    if (!item || from === target) return;
    if (S.gear[target]) A.addToBag(S.gear[target], target, 'replaced');
    delete S.gear[from];
    item.slot = target; item.naturalSlot = target;
    if (target === 'offhand') {
      item.twoHanded = false;
      if (S.gear.mainhand && S.gear.mainhand.twoHanded) { A.addToBag(S.gear.mainhand, 'mainhand', 'replaced'); delete S.gear.mainhand; }
    }
    if (target === 'mainhand' && item.twoHanded && S.gear.offhand) { A.addToBag(S.gear.offhand, 'offhand', 'replaced'); delete S.gear.offhand; }
    if (target === 'ranged') item.twoHanded = false;
    S.gear[target] = item;
    A.GEAR.selectedSlot = target;
  }

  function bindGear() {
    const S = A.state;
    $$('[data-slot]').forEach(b => b.addEventListener('click', () => { A.GEAR.selectedSlot = b.dataset.slot; A.renderActive(); }));
    const card = $('#itemEditorCard');
    if (!card) return;
    const slotId = A.GEAR.selectedSlot;
    const cls = E.getClass(S.classId);

    const createBtn = $('[data-action="create-item"]', card);
    if (createBtn) createBtn.addEventListener('click', () => {
      const it = E.blankItem(slotId, 'Legendary');
      if (A.WEAPON_SLOTS.includes(slotId)) it.stats.weaponDps = 0;
      if (slotId === 'offhand' && S.gear.mainhand && S.gear.mainhand.twoHanded) { A.addToBag(S.gear.mainhand, 'mainhand', 'replaced'); delete S.gear.mainhand; }
      S.gear[slotId] = it;
      A.commit('New item created in ' + A.slotLabel(slotId) + '.');
    });

    const editor = $('#itemEditor', card);
    if (!editor) return;
    const getItem = () => A.state.gear[slotId];

    editor.addEventListener('change', e => {
      const el = e.target, item = getItem();
      if (!item) return;
      if (el.matches('[data-field]')) {
        const f = el.dataset.field;
        if (f === 'name' || f === 'rarity' || f === 'aspectName' || f === 'aspectText') item[f] = el.value;
        else if (f === 'slot') {
          const target = el.value;
          moveItemToSlot(slotId, target);
          A.commit();
          return;
        } else if (f === 'twoHanded') {
          item.twoHanded = el.checked;
          if (item.twoHanded && slotId === 'mainhand' && A.state.gear.offhand) { A.addToBag(A.state.gear.offhand, 'offhand', 'replaced'); delete A.state.gear.offhand; A.toast('Off-Hand moved to the Upgrade Lab bag.', 'info'); }
        } else if (f === 'masterworked') {
          item.masterworked = el.checked;
          item.masterwork = el.checked ? 12 : 0;
          if (!el.checked) item.orange = null;
        } else if (['itemPower', 'armor', 'masterwork', 'sockets'].includes(f)) item[f] = Math.max(0, E.num(el.value));
        A.commit();
        return;
      }
      if (el.matches('[data-stat]')) {
        const key = el.dataset.stat;
        let v = parseFloat(el.value);
        if (!isFinite(v)) v = 0;
        item.stats[key] = v;
        A.commit();
        return;
      }
      if (el.matches('[data-stat-tempered]')) {
        const key = el.dataset.statTempered;
        if (el.checked) {
          const value = item.tempered && item.tempered.key === key ? item.tempered.value : E.num(item.stats[key]);
          item.tempered = { key, value };
        } else if (item.tempered && item.tempered.key === key) {
          item.tempered = null;
        }
        A.commit();
        return;
      }
      if (el.matches('[data-tempered-value]')) {
        if (!item.tempered || item.tempered.key !== el.dataset.temperedValue) return;
        item.tempered.value = Math.max(0, E.num(el.value));
        A.commit();
        return;
      }
      if (el.matches('[data-stat-orange]')) {
        const key = el.dataset.statOrange;
        item.orange = el.checked ? key : (item.orange === key ? null : item.orange);
        A.commit();
        return;
      }
      if (el.matches('[data-mult-field]')) {
        const i = Number(el.dataset.index), f = el.dataset.multField;
        if (!item.multipliers[i]) return;
        if (f === 'value') item.multipliers[i].value = E.num(el.value);
        else item.multipliers[i][f] = el.value;
        A.commit();
        return;
      }
    });

    editor.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const item = getItem();
      if (!item) return;
      if (btn.dataset.removeStat) {
        delete item.stats[btn.dataset.removeStat];
        A.commit();
      } else if (btn.dataset.action === 'add-stat') {
        const sel = $('#addStatSelect', editor);
        if (!sel) return;
        const key = sel.value;
        if (item.stats[key] == null) item.stats[key] = defaultStatValue(key, cls);
        A.commit();
      } else if (btn.dataset.action === 'add-mult') {
        item.multipliers = item.multipliers || [];
        item.multipliers.push({ name: 'Critical Strike Damage Multiplier', bucket: 'crit', value: 20 });
        A.commit();
      } else if (btn.dataset.removeMult != null) {
        item.multipliers.splice(Number(btn.dataset.removeMult), 1);
        A.commit();
      } else if (btn.dataset.removeOther != null) {
        item.otherStats.splice(Number(btn.dataset.removeOther), 1);
        A.commit();
      } else if (btn.dataset.addAspectMult != null) {
        const sugg = P.suggestAspectMultipliers(item.aspectText);
        const s = sugg[Number(btn.dataset.addAspectMult)];
        if (!s) return;
        const S2 = A.state;
        S2.multipliers.push({ id: E.newId('m'), name: (item.name || 'Item') + ' — aspect', bucket: s.bucket, value: s.value, uptime: 100, enabled: true });
        A.commit('Added +' + s.value + '% [x] (' + s.bucket + ') to your buffs. Adjust its uptime in Build & Stats.', 'success');
      } else if (btn.dataset.action === 'copy-to-bag') {
        const c = A.addToBag(item, slotId, 'bag');
        A.commit('Copied "' + c.name + '" to the Upgrade Lab bag.');
      } else if (btn.dataset.action === 'unequip') {
        const c = A.addToBag(item, slotId, 'bag');
        delete A.state.gear[slotId];
        A.commit('Moved "' + c.name + '" to the Upgrade Lab bag.');
      } else if (btn.dataset.action === 'delete-item') {
        if (!window.confirm('Delete "' + item.name + '" permanently? It will not be moved to the bag.')) return;
        delete A.state.gear[slotId];
        A.commit('Item deleted.');
      }
    });
  }

  A.registerTab('gear', renderGear);
})();
