/* Import Studio: screenshot OCR with crop + review, editable parse preview, stats-sheet import. */
(function () {
  'use strict';
  const A = window.D4App, E = A.E, P = A.P, DATA = A.DATA, DEMO = A.DEMO, OCR = A.OCR;
  const $ = A.$, $$ = A.$$, esc = A.esc, escAttr = A.escAttr;

  let cropDrag = null;
  let ocrHandlerBound = false;
  let viewClickBound = false;

  const SHEET_ORDER = ['weaponDps', 'attackSpeed', 'mainStat', 'critChance', 'critDamage', 'vulnerableDamage', 'overpowerChance', 'overpowerDamage', 'allDamage', 'dmgPhysical', 'dmgFire', 'dmgCold', 'dmgLightning', 'dmgPoison', 'dmgShadow', 'dmgHoly', 'life', 'armor', 'dr', 'dodge', 'resPhysical', 'resFire', 'resCold', 'resLightning', 'resPoison', 'resShadow', 'cdr', 'resourceCostReduction', 'luckyHit'];

  function currentI() { return A.importDraft; }
  function sheetLabel(key, cls) {
    if (key === 'life') return 'Maximum Life';
    if (key === 'resAll') return 'All Resistances';
    return A.itemStatLabel(key, cls);
  }
  function sheetSuffix(key, cls) {
    if (key === 'life') return 'flat';
    return E.statMeta(key, cls).suffix || 'flat';
  }
  function sheetStep(key, cls) {
    return ['life', 'armor', 'mainStat'].includes(key) || E.RES_KEYS.includes(key) ? 1 : (E.statMeta(key, cls).step || 0.1);
  }

  /* ======================= Capture card ======================= */
  function captureHtml(I) {
    const cls = E.getClass(A.state.classId);
    const hasImg = !!I.img;
    const dropBody = hasImg ? (
      '<div class="crop-wrap"><canvas id="cropCanvas" class="crop-canvas" aria-label="Image crop preview. Drag to select the area to recognize."></canvas>' +
      '<div class="crop-hint">Drag a box around the tooltip or stat panel. Leave full image selected for stats sheets.</div>' +
      '<div class="crop-toolbar"><span class="muted small">Crop: ' + Math.round(I.crop.x * 100) + '% / ' + Math.round(I.crop.y * 100) + '% · ' + Math.round(I.crop.w * 100) + '% × ' + Math.round(I.crop.h * 100) + '%</span>' +
      '<span class="crop-btns"><button class="btn btn-small" type="button" data-imp="reset-crop">Reset crop</button><button class="btn btn-primary btn-small" type="button" data-imp="recognize"' + (I.status === 'working' ? ' disabled' : '') + '>' + (I.status === 'working' ? 'Recognizing…' : 'Recognize selection') + '</button></span></div></div>'
    ) : (
      '<div class="dropzone" id="dropzone" tabindex="0" role="button" aria-label="Paste, drop or choose a screenshot">' +
        '<div class="dropzone-icon">' + A.svgIcon('import', 34) + '</div>' +
        '<h3>Paste, drop or choose a screenshot</h3>' +
        '<p class="muted">Press <kbd>Ctrl</kbd> + <kbd>V</kbd> anywhere on this page, drag an image here, or pick a file. Images never leave your computer — OCR runs locally in your browser.</p>' +
        '<div class="dropzone-actions"><button class="btn btn-primary" type="button" data-imp="pick-file">Choose image</button><button class="btn" type="button" data-imp="paste-image">Paste from clipboard</button></div>' +
        '<div class="dropzone-foot muted small">Works with in-game tooltips, item comparison panes, and character stat sheets.</div>' +
      '</div>'
    );

    const progress = I.status === 'working' ? (
      '<div class="ocr-progress"><div class="ocr-progress-head"><span>' + esc(I.statusText || 'Starting OCR…') + '</span><strong id="ocrPct">' + Math.round((I.progress || 0) * 100) + '%</strong></div><div class="progress-track"><span id="ocrBar" style="width:' + Math.round((I.progress || 0) * 100) + '%"></span></div><div class="muted small">First run loads the OCR engine (~10 MB, cached by the browser).</div></div>'
    ) : (I.status === 'error' ? '<div class="alert alert-error">' + esc(I.error || 'OCR failed.') + '</div>' : (I.ocrMeta ? '<div class="ocr-meta"><span class="ocr-badge">OCR done</span><span class="muted small">' + (I.ocrMeta.elapsedMs / 1000).toFixed(1) + 's · confidence ' + Math.round(I.ocrMeta.confidence) + '% · ' + I.ocrMeta.width + '×' + I.ocrMeta.height + ' processed' + (I.ocrMeta.label ? ' · ' + esc(I.ocrMeta.label) + ' read' : '') + '</span></div>' : ''));

    const reads = (I.status !== 'working' && I.ocrReads && I.ocrReads.length > 1)
      ? '<div class="ocr-reads"><span class="muted small">OCR reads — pick the one that looks right:</span><div class="ocr-read-btns">' +
        I.ocrReads.map((r, i) => '<button type="button" class="read-btn' + (i === I.readIndex ? ' active' : '') + '" data-imp="ocr-read" data-index="' + i + '" title="' + escAttr(r.label + ' read — ' + readStatCount(r) + ' stats parsed') + '">' + esc(r.label) + ' <span class="muted small">' + readStatCount(r) + ' stats</span></button>').join('') +
        '</div></div>'
      : '';

    const samples = I.mode === 'sheet'
      ? '<button class="btn btn-ghost btn-small" type="button" data-imp="sample" data-sample="sheet">Load sample stats sheet</button>'
      : '<button class="btn btn-ghost btn-small" type="button" data-imp="sample" data-sample="chest">Sample chest tooltip</button><button class="btn btn-ghost btn-small" type="button" data-imp="sample" data-sample="weapon">Sample weapon tooltip</button>';

    return '<section class="card capture-card">' +
      '<div class="section-head tight"><div><div class="eyebrow">Step 1</div><h2>Capture &amp; recognize</h2></div>' +
        '<div class="seg-control" role="group" aria-label="Import mode"><button type="button" class="seg' + (I.mode === 'gear' ? ' active' : '') + '" data-imp="mode" data-mode="gear">Gear tooltip</button><button type="button" class="seg' + (I.mode === 'sheet' ? ' active' : '') + '" data-imp="mode" data-mode="sheet">Stats sheet</button></div></div>' +
      '<p class="page-sub">' + (I.mode === 'gear'
        ? 'Import one item tooltip at a time. After OCR, fix any misread lines in the raw text or in the parsed preview, then equip the item or send it to the Upgrade Lab bag.'
        : 'Import a screenshot of your character stats page. Every detected stat is listed in Step 2; apply them to update your character totals. Undetected stats are left unchanged.') + '</p>' +
      '<details class="text-fallback import-order"' + (Object.keys(A.state.gear || {}).length === 0 ? ' open' : '') + '><summary>How imports combine <span class="muted small">(recommended order)</span></summary>' +
        '<div class="order-body"><ol>' +
          '<li><strong>Gear first.</strong> Import each equipped item (or create it on the Gear tab).</li>' +
          '<li><strong>Talisman next.</strong> Set your seal, set charms and Horadric jewelry in Build &amp; Stats.</li>' +
          '<li><strong>Stats sheet last.</strong> The sheet is a <em>total</em>, not a bonus: the app subtracts gear + Talisman and stores the rest (paragon, skills, base stats) as the non-gear baseline.</li>' +
        '</ol><p class="muted small">After that, only update gear as it changes — totals move by the gear difference. Re-apply the sheet when your non-gear sources change (paragon points, levels, skill passives). Importing the sheet on a build with missing gear bakes that gear into the baseline, and adding it later double-counts it.</p></div></details>' +
      dropBody + progress + reads +
      (I.fileName ? '<div class="file-line"><span class="muted small">' + esc(I.fileName) + '</span><button class="link-btn" type="button" data-imp="pick-file">Replace image</button></div>' : '') +
      '<div class="ocr-options">' +
        '<p class="muted small ocr-auto-note">Each screenshot is read three ways (standard, sparse and high-contrast), then the read that parses into the most usable item is selected automatically. Switch reads above if another one looks better.</p>' +
        '<input type="file" id="importFileInput" accept="image/*" hidden>' +
      '</div>' +
      '<details class="text-fallback"' + (!I.img && (I.rawText || I.mode === 'gear' || I.mode === 'sheet') ? ' open' : '') + '><summary>Or paste text manually <span class="muted small">(no screenshot needed)</span></summary>' +
        '<textarea id="rawText" class="raw-text" rows="10" spellcheck="false" placeholder="' + (I.mode === 'gear' ? 'Paste or type the item tooltip text here — name, item power, affixes, aspect…' : 'Paste or type the stats-sheet text here — e.g. Life 32,200, Armor 9,921, Critical Strike Chance 66.0%…') + '">' + esc(I.rawText || '') + '</textarea>' +
        '<div class="raw-text-actions"><span class="sample-links"><span class="muted small">Try:</span>' + samples + '</span><button class="btn btn-primary btn-small" type="button" data-imp="parse">Parse text</button></div>' +
      '</details>' +
    '</section>';
  }

  /* ======================= Gear preview ======================= */
  function gearStatRows(item, cls) {
    const entries = A.sortedStatEntries(item.stats);
    if (!entries.length) return '<div class="muted small empty-inline-note">No stats recognized yet. Add them below or fix the raw text and re-parse.</div>';
    const temperedKey = item.tempered && item.tempered.key;
    const masterworked = !!item.masterworked;
    return entries.map(([key, value]) => {
      const suffix = E.statMeta(key, cls).suffix || 'flat';
      const isTempered = temperedKey === key;
      const isOrange = item.orange === key;
      return '<div class="stat-edit-row"><span class="stat-edit-label">' + esc(A.itemStatLabel(key, cls)) + '</span>' +
        '<div class="stat-edit-input"><input type="number" step="' + A.itemStatStep(key, cls) + '" inputmode="decimal" data-pstat="' + escAttr(key) + '" value="' + escAttr(A.fmtNumInput(value)) + '" aria-label="' + escAttr(A.itemStatLabel(key, cls)) + '"><span class="suffix">' + esc(suffix) + '</span></div>' +
        '<button class="icon-btn danger" type="button" data-imp="remove-pstat" data-key="' + escAttr(key) + '" title="Remove stat" aria-label="Remove ' + escAttr(A.itemStatLabel(key, cls)) + '">×</button>' +
        '<div class="stat-flags">' +
          '<label class="stat-flag' + (isTempered ? ' on' : '') + '" title="Mark this affix as the tempered bonus. Tempers are left out of upgrade comparisons."><input type="checkbox" data-pstat-tempered="' + escAttr(key) + '"' + (isTempered ? ' checked' : '') + '> Tempered</label>' +
          (isTempered ? '<span class="stat-flag-value"><input type="number" step="1" inputmode="decimal" data-ptempered-value="' + escAttr(key) + '" value="' + escAttr(A.fmtNumInput(item.tempered.value)) + '" aria-label="Tempered roll value"><span class="suffix">roll</span></span>' : '') +
          '<label class="stat-flag' + (isOrange ? ' on' : '') + (masterworked ? '' : ' disabled') + '" title="' + (masterworked ? 'Mark this affix as the one that got the orange +25% masterwork bonus.' : 'Enable Masterworked first to mark the orange bonus affix.') + '"><input type="checkbox" data-pstat-orange="' + escAttr(key) + '"' + (isOrange ? ' checked' : '') + (masterworked ? '' : ' disabled') + '> Orange +25%</label>' +
        '</div></div>';
    }).join('');
  }
  function gearMultRows(item) {
    if (!item.multipliers || !item.multipliers.length) return '<div class="muted small empty-inline-note">No separate [x] multipliers recognized.</div>';
    return item.multipliers.map((m, i) =>
      '<div class="mult-edit-row"><input type="text" data-pmult="name" data-index="' + i + '" value="' + escAttr(m.name || '') + '" aria-label="Multiplier name">' +
      '<select data-pmult="bucket" data-index="' + i + '" aria-label="Multiplier bucket">' + A.BUCKETS.map(b => '<option value="' + b.id + '"' + ((m.bucket || 'global') === b.id ? ' selected' : '') + '>' + b.label + '</option>').join('') + '</select>' +
      '<div class="stat-edit-input"><input type="number" step="0.1" data-pmult="value" data-index="' + i + '" value="' + escAttr(A.fmtNumInput(m.value)) + '" aria-label="Multiplier value"><span class="suffix">% [x]</span></div>' +
      '<button class="icon-btn danger" type="button" data-imp="remove-pmult" data-index="' + i + '" title="Remove multiplier">×</button></div>').join('');
  }
  function gearPreviewHtml(I) {
    const it = I.pendingItem, gr = I.gearResult, cls = E.getClass(A.state.classId);
    const options = A.statAddOptions(cls);
    const warnings = (gr && gr.warnings) || [];
    const conf = gr ? gr.confidence : 0;
    const equipped = A.state.gear[it.compareSlot];
    const targetSlot = E.getSlot(it.compareSlot) || E.getSlot(it.slot) || DATA.slots[0];
    const slotOptions = DATA.slots.map(s => '<option value="' + s.id + '"' + (s.id === it.compareSlot ? ' selected' : '') + '>' + s.name + (A.state.gear[s.id] ? ' — ' + esc(A.state.gear[s.id].name) : ' — empty') + '</option>').join('');
    const naturalOptions = DATA.slots.map(s => '<option value="' + s.id + '"' + ((it.naturalSlot || it.slot) === s.id ? ' selected' : '') + '>' + s.name + '</option>').join('');
    const equipNote = it.compareSlot === 'offhand' && A.state.gear.mainhand && A.state.gear.mainhand.twoHanded ? '<div class="alert alert-warn">Your Main Hand is two-handed. Equipping this off-hand will move the Main Hand weapon to the Upgrade Lab bag.</div>' : '';
    const aspectSuggestions = P.suggestAspectMultipliers(it.aspectText || '');
    return '<div class="preview-head"><div><div class="eyebrow">Step 2 · Parsed gear</div><h2>' + esc(it.name || 'Imported Item') + '</h2></div><span class="conf-pill ' + (conf >= 70 ? 'good' : conf >= 40 ? 'warn' : 'bad') + '">' + Math.round(conf) + '% parse confidence</span></div>' +
      (warnings.length ? '<div class="alert alert-warn"><strong>Review these points:</strong><ul>' + warnings.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul></div>' : '') +
      '<p class="muted small">OCR and parsing are best-effort. Compare each field with the tooltip and correct anything that looks off before saving.</p>' +
      '<div class="form-grid">' +
        '<label class="field span2"><span>Item name</span><input type="text" data-pfield="name" value="' + escAttr(it.name) + '" maxlength="80"></label>' +
        '<label class="field"><span>Rarity</span><select data-pfield="rarity">' + A.RARITIES.map(r => '<option' + (r === it.rarity ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Item type</span><select data-pfield="naturalSlot">' + naturalOptions + '</select></label>' +
        '<label class="field"><span>Item Power</span><input type="number" step="1" data-pfield="itemPower" value="' + escAttr(A.fmtNumInput(it.itemPower)) + '"></label>' +
        '<label class="field"><span>Base item armor</span><input type="number" step="1" data-pfield="armor" value="' + escAttr(A.fmtNumInput(it.armor)) + '"></label>' +
        '<label class="field"><span>Sockets</span><input type="number" step="1" min="0" max="6" data-pfield="sockets" value="' + escAttr(A.fmtNumInput(it.sockets)) + '"></label>' +
        '<label class="field checkbox-field span2"><input type="checkbox" data-pfield="masterworked"' + (it.masterworked ? ' checked' : '') + '><span>Masterworked <em>(values include masterwork; mark the orange +25% affix below)</em></span></label>' +
        (A.WEAPON_SLOTS.includes(it.naturalSlot) ? '<label class="field"><span>Weapon DPS <em>(weapons)</em></span><input type="number" step="1" data-pstat="weaponDps" value="' + escAttr(A.fmtNumInput(it.stats.weaponDps || 0)) + '"></label>' : '') +
        '<label class="field span2"><span>Equip / compare against slot</span><select data-pfield="compareSlot">' + slotOptions + '</select></label>' +
        '<label class="field checkbox-field span2"><input type="checkbox" data-pfield="twoHanded"' + (it.twoHanded ? ' checked' : '') + (it.naturalSlot && it.naturalSlot !== 'mainhand' ? ' disabled' : '') + '><span>Two-handed weapon <em>(Main Hand only; moves any Off-Hand to the bag)</em></span></label>' +
      '</div>' + equipNote +
      '<section class="editor-section"><div class="section-head tight"><h3>Affixes &amp; stats</h3><span class="muted small">Roll values, not ranges</span></div>' +
        '<div class="stat-edit-list">' + gearStatRows(it, cls) + '</div>' +
        '<div class="add-row"><select id="pAddStat" aria-label="Stat to add">' + options.map(o => '<option value="' + o.v + '">' + esc(o.l) + '</option>').join('') + '</select><button class="btn btn-small" type="button" data-imp="add-pstat">Add stat</button></div></section>' +
      '<section class="editor-section"><div class="section-head tight"><h3>Item multipliers</h3></div><div class="mult-edit-list">' + gearMultRows(it) + '</div><button class="btn btn-small" type="button" data-imp="add-pmult">Add multiplier</button></section>' +
      '<section class="editor-section"><div class="section-head tight"><h3>Aspect / unique power</h3><span class="muted small">Reference only until you add it as a buff</span></div>' +
        '<label class="field"><span>Aspect name</span><input type="text" data-pfield="aspectName" value="' + escAttr(it.aspectName || '') + '"></label>' +
        '<label class="field"><span>Aspect text</span><textarea rows="2" data-pfield="aspectText">' + esc(it.aspectText || '') + '</textarea></label>' +
        (aspectSuggestions.length ? '<div class="suggestion-row"><span class="muted small">Quick-model from the power text:</span>' + aspectSuggestions.map((s, i) => '<button class="btn btn-ghost btn-small" type="button" data-imp="add-aspect-mult" data-index="' + i + '">+ ' + s.value + '% [x] (' + s.bucket + ')</button>').join('') + '</div>' : '') +
      '</section>' +
      (it.otherStats && it.otherStats.length ? '<section class="editor-section"><div class="eyebrow">Tracked only - not counted</div>' + it.otherStats.map((o, i) => '<div class="other-stat-row"><span>' + esc(o.text) + '</span><button class="icon-btn danger" type="button" data-imp="remove-other" data-index="' + i + '" title="Remove line">×</button></div>').join('') + '</section>' : '') +
      '<div class="import-actions"><button class="btn btn-primary" type="button" data-imp="equip-pending">Equip to ' + esc(targetSlot.name) + '</button>' +
        '<button class="btn" type="button" data-imp="bag-pending">Send to Upgrade Lab bag</button>' +
        '<span class="muted small">' + (equipped ? 'Equipping replaces ' + esc(equipped.name) + ' and moves it to the bag.' : 'This slot is currently empty.') + '</span></div>';
  }

  /* ======================= Sheet preview ======================= */
  function sheetPreviewHtml(I) {
    const res = I.result, ps = I.pendingSheet, cls = E.getClass(A.state.classId), d = A.derived();
    const warnings = (res && res.warnings) || [];
    const infoBits = [];
    if (res && res.info) {
      if (res.info.attackPower != null) infoBits.push('<span class="info-chip">Sheet Attack Power: <strong>' + E.fmtInt(res.info.attackPower) + '</strong></span>');
      if (res.info.toughness != null) infoBits.push('<span class="info-chip">Sheet Toughness: <strong>' + E.fmtInt(res.info.toughness) + '</strong></span>');
    }
    const keys = Object.keys(ps.values).sort((a, b) => SHEET_ORDER.indexOf(a) - SHEET_ORDER.indexOf(b));
    let rows = '';
    if (keys.length) {
      rows = '<div class="sheet-import-table"><div class="sheet-import-head"><span></span><span>Stat</span><span>Imported value</span><span>Current total</span></div>' + keys.map(key => {
        const meta = E.statMeta(key, cls);
        const current = key === 'life' ? d.defense.life : E.RES_KEYS.includes(key) ? d.res[key.replace(/^res/, '').replace(/^./, c => c.toLowerCase())] : d.totals[key];
        const changed = Math.abs(E.num(current) - E.num(ps.values[key])) >= (sheetSuffix(key, cls) === '%' ? 0.05 : 0.5);
        return '<label class="sheet-import-row"><input type="checkbox" data-sheet-toggle="' + key + '"' + (ps.enabled[key] !== false ? ' checked' : '') + ' aria-label="Apply ' + escAttr(sheetLabel(key, cls)) + '">' +
          '<span class="si-label">' + esc(sheetLabel(key, cls)) + '</span>' +
          '<span class="stat-edit-input"><input type="number" step="' + sheetStep(key, cls) + '" inputmode="decimal" data-sheet-value="' + key + '" value="' + escAttr(A.fmtNumInput(ps.values[key])) + '"><span class="suffix">' + esc(sheetSuffix(key, cls)) + '</span></span>' +
          '<span class="si-current">' + E.statDisplayValue(key, current, cls) + (changed ? ' <span class="diff-dot" title="Differs from current total"></span>' : '') + '</span></label>';
      }).join('') + '</div>';
    } else {
      rows = '<div class="empty-inline"><p class="muted">No stat-sheet fields were recognized in this text. Fix obvious OCR mistakes in the raw text and press “Parse text”, or enter stats manually in Build &amp; Stats.</p></div>';
    }
    const missing = (res && res.missing) || [];
    const enabledCount = keys.filter(k => ps.enabled[k] !== false).length;
    // Applying a total before gear/Talisman is entered bakes them into the baseline and
    // double-counts them once they are added. Warn before the user commits.
    const gearCount = Object.keys(A.state.gear || {}).length;
    const orderNotes = [];
    if (!gearCount) orderNotes.push('No gear is entered yet. This sheet already includes your gear, so applying it now stores those totals as the non-gear baseline — gear added afterwards would stack. Import your equipped gear first, then apply the sheet (or re-apply it after adding gear).');
    else if (gearCount < 6) orderNotes.push('Only ' + gearCount + ' of 11 slots have gear. Any missing piece is already inside this sheet, so it would be counted twice when you add it. Add the missing gear and re-apply the sheet.');
    if (d.talisman && !d.talisman.used) orderNotes.push('No Talisman charms are set. If you have charms equipped in game, add them in Build & Stats first — Talisman stats are subtracted like gear.');
    const orderAlert = orderNotes.length ? '<div class="alert alert-warn"><strong>Before you apply:</strong><ul>' + orderNotes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' : '';
    return '<div class="preview-head"><div><div class="eyebrow">Step 2 · Parsed stats sheet</div><h2>' + keys.length + ' stat' + (keys.length === 1 ? '' : 's') + ' detected</h2></div><span class="conf-pill ' + (keys.length >= 12 ? 'good' : keys.length >= 5 ? 'warn' : 'bad') + '">' + keys.length + ' found</span></div>' +
      orderAlert +
      (warnings.length ? '<div class="alert alert-warn"><strong>Review these points:</strong><ul>' + warnings.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul></div>' : '') +
      (infoBits.length ? '<div class="info-chips">' + infoBits + '<span class="muted small">Summary numbers are shown for reference; the model uses the individual stats below.</span></div>' : '') +
      (keys.length ? '<p class="muted small">Only checked stats are applied. Unchecking a row leaves that total untouched. Editing a total rewrites the non-gear baseline for that stat.</p>' + rows : rows) +
      (missing.length && keys.length ? '<div class="missing-block"><span class="eyebrow">Not detected — left unchanged</span><div class="missing-chips">' + missing.map(k => '<span class="missing-chip">' + esc(sheetLabel(k, cls)) + '</span>').join('') + '</div></div>' : '') +
      '<div class="import-actions"><button class="btn btn-primary" type="button" data-imp="apply-sheet"' + (enabledCount ? '' : ' disabled') + '>Apply ' + enabledCount + ' checked stat' + (enabledCount === 1 ? '' : 's') + ' to build</button><button class="btn" type="button" data-goto="build">Open Build &amp; Stats</button></div>';
  }

  function resultHtml(I) {
    if (I.message) {
      return '<div class="import-success"><div class="success-mark">' + A.svgIcon('shield', 34) + '</div><h2>' + esc(I.message.title || 'Saved') + '</h2><p class="muted">' + esc(I.message.body || '') + '</p><div class="success-actions">' +
        (I.message.actions || []).map(a => '<button class="btn ' + (a.primary ? 'btn-primary' : '') + '" type="button" data-goto="' + a.goto + '">' + esc(a.label) + '</button>').join('') +
        '<button class="btn" type="button" data-imp="dismiss-message">Import another</button></div></div>';
    }
    if (I.mode === 'gear') {
      if (I.pendingItem) return gearPreviewHtml(I);
      return '<div class="empty-result"><div class="empty-slot-icon">' + A.svgIcon('gear', 30) + '</div><h3>Your imported item will appear here</h3><p class="muted">OCR text is parsed into name, rarity, slot, item power, armor, weapon DPS, affixes and aspect. Everything stays editable so you can fix OCR mistakes before saving.</p>' +
        '<ul class="tips-list"><li>Hover an item in game and screenshot the tooltip, or use the item comparison pane with your equipped piece.</li><li>Drag a tight crop around the tooltip for the cleanest OCR.</li><li>If a line is misread, edit the raw text and press <strong>Parse text</strong> again.</li></ul></div>';
    }
    if (I.pendingSheet) return sheetPreviewHtml(I);
    return '<div class="empty-result"><div class="empty-slot-icon">' + A.svgIcon('build', 30) + '</div><h3>Imported stats will appear here</h3><p class="muted">Open your character sheet (default <kbd>C</kbd>), screenshot the stats and attributes panel, and import it here. Each recognized stat can be reviewed, edited or excluded before it updates your build.</p>' +
      '<ul class="tips-list"><li>One tall screenshot of the stats + attributes panel works best.</li><li>Values are matched against your current class for the primary stat.</li><li>Missing stats are never overwritten — only detected, checked rows are applied.</li></ul></div>';
  }

  /* ======================= Rendering ======================= */
  function renderImport() {
    const I = currentI();
    A.$('#view').innerHTML =
      '<div class="page-head"><div><div class="eyebrow">Screenshot → structured build data</div><h1>Import Studio</h1><p class="page-sub">Paste a gear tooltip or character stat sheet. OCR runs entirely in your browser, then the parser turns the text into editable stats.</p></div>' +
        '<div class="page-actions"><span class="privacy-pill">' + A.svgIcon('shield', 15) + ' Local-only OCR</span></div></div>' +
      '<div class="import-grid">' + captureHtml(I) + '<section class="card result-card" id="importResult">' + resultHtml(I) + '</section></div>' +
      '<div class="assumption-note import-note">OCR uses Tesseract.js (LSTM, English) bundled with this site. Accuracy depends on screenshot resolution, UI scaling and font contrast. Always review recognized values — Diablo IV has no official armory API or gear-text export.</div>';
    bindImport();
  }

  function drawCropper() {
    const I = currentI();
    if (!I.img) return;
    const canvas = document.getElementById('cropCanvas');
    if (!canvas) return;
    const img = I.img, maxW = Math.min(760, Math.max(320, canvas.parentElement ? canvas.parentElement.clientWidth - 4 : 620));
    const scale = Math.min(1, maxW / img.width);
    const w = Math.max(120, Math.round(img.width * scale)), h = Math.max(80, Math.round(img.height * scale));
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img.source, 0, 0, img.width, img.height, 0, 0, w, h);
    const c = I.crop;
    const rx = c.x * w, ry = c.y * h, rw = c.w * w, rh = c.h * h;
    ctx.fillStyle = 'rgba(6, 4, 3, 0.62)';
    ctx.fillRect(0, 0, w, ry); ctx.fillRect(0, ry + rh, w, h - ry - rh);
    ctx.fillRect(0, ry, rx, rh); ctx.fillRect(rx + rw, ry, w - rx - rw, rh);
    ctx.strokeStyle = '#f0b65c'; ctx.lineWidth = 2; ctx.setLineDash([7, 4]);
    ctx.strokeRect(rx + 1, ry + 1, Math.max(0, rw - 2), Math.max(0, rh - 2));
    ctx.setLineDash([]);
    if (rw > 26 && rh > 20) {
      ctx.fillStyle = 'rgba(240, 182, 92, 0.92)';
      [[rx, ry], [rx + rw, ry], [rx, ry + rh], [rx + rw, ry + rh]].forEach(([x, y]) => ctx.fillRect(x - 4, y - 4, 8, 8));
    }
  }

  function bindCropper() {
    const canvas = document.getElementById('cropCanvas');
    if (!canvas) return;
    drawCropper();
    const toNorm = e => {
      const r = canvas.getBoundingClientRect();
      return { x: E.clamp((e.clientX - r.left) / r.width, 0, 1), y: E.clamp((e.clientY - r.top) / r.height, 0, 1) };
    };
    canvas.addEventListener('pointerdown', e => {
      if (!currentI().img) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      cropDrag = { start: toNorm(e), cur: toNorm(e), canvas, base: canvas.toDataURL('image/png') };
    });
    canvas.addEventListener('pointermove', e => {
      if (!cropDrag) return;
      cropDrag.cur = toNorm(e);
      const { start, cur } = cropDrag;
      const x = Math.min(start.x, cur.x), y = Math.min(start.y, cur.y), w = Math.abs(cur.x - start.x), h = Math.abs(cur.y - start.y);
      const c2 = cropDrag.canvas.getContext('2d');
      const im = new Image();
      // Draw the drag rectangle live on top of a snapshot.
      const snap = new Image();
      snap.onload = () => {
        if (!cropDrag) return;
        const cv = cropDrag.canvas, ctx = cv.getContext('2d');
        ctx.drawImage(snap, 0, 0);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = 'rgba(6, 4, 3, 0.62)';
        ctx.fillRect(0, 0, W, y * H); ctx.fillRect(0, (y + h) * H, W, H - (y + h) * H);
        ctx.fillRect(0, y * H, x * W, h * H); ctx.fillRect((x + w) * W, y * H, W - (x + w) * W, h * H);
        ctx.strokeStyle = '#f0b65c'; ctx.lineWidth = 2; ctx.setLineDash([7, 4]);
        ctx.strokeRect(x * W + 1, y * H + 1, Math.max(0, w * W - 2), Math.max(0, h * H - 2));
        ctx.setLineDash([]);
      };
      snap.src = cropDrag.base;
    });
    const finish = e => {
      if (!cropDrag) return;
      const d = cropDrag; cropDrag = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const x = Math.min(d.start.x, d.cur.x), y = Math.min(d.start.y, d.cur.y), w = Math.abs(d.cur.x - d.start.x), h = Math.abs(d.cur.y - d.start.y);
      if (w < 0.03 || h < 0.03) { drawCropper(); return; }
      const I = currentI();
      I.crop = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, w: Math.round(w * 1000) / 1000, h: Math.round(h * 1000) / 1000 };
      I.message = null;
      renderImport();
    };
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', () => { cropDrag = null; drawCropper(); });
  }

  /* ======================= OCR + parsing ======================= */
  function handleOcrProgress(m) {
    const I = currentI();
    if (I.status !== 'working') return;
    const labels = {
      'loading tesseract core': 'Loading OCR core…', 'initializing tesseract': 'Initializing OCR engine…',
      'loading language traineddata': 'Loading English language data…', 'initializing api': 'Preparing OCR engine…',
      'recognizing text': 'Reading text from image…',
    };
    let pct = I.progress || 0;
    if (m.status === 'recognizing text') pct = 0.15 + 0.85 * E.clamp(E.num(m.progress), 0, 1);
    else pct = Math.max(pct, 0.08);
    I.progress = pct; I.statusText = labels[m.status] || I.statusText || 'Working…';
    const bar = document.getElementById('ocrBar'), pctEl = document.getElementById('ocrPct');
    if (bar) bar.style.width = Math.round(pct * 100) + '%';
    if (pctEl) pctEl.textContent = Math.round(pct * 100) + '%';
    A.updateChrome();
  }

  function scoreGearRead(r, read) {
    const affixes = (r.parsed && r.parsed.affixes) || [];
    const ok = affixes.filter(a => a.ok).length;
    const unmodeled = ((r.parsed && r.parsed.unmodeled) || []).length;
    let s = ok * 14 - unmodeled * 4;
    if (r.item.itemPower) s += 5;
    if (r.item.armor) s += 3;
    if (r.item.rarity) s += 4;
    if (r.item.slot) s += 4;
    if (r.item.name) s += 5;
    // Icon glyphs and decorative-font noise in the title read as punctuation; prefer cleaner titles.
    s -= ((r.item.name || '').match(/[^A-Za-z' \-]/g) || []).length * 2;
    s += Math.min(6, (read.confidence || 0) / 15);
    return s;
  }
  function scoreSheetRead(r, read) {
    return ((r.found || []).length) * 8 + (read.confidence || 0) / 10;
  }

  function readStatCount(read) {
    if (!read || !read.parsed) return 0;
    if (read.parsed.item) return ((read.parsed.parsed && read.parsed.parsed.affixes) || []).filter(a => a.ok).length;
    return (read.parsed.found || []).length;
  }

  function applyRead(I, index) {
    const read = (I.ocrReads || [])[index];
    if (!read) return;
    I.readIndex = index;
    I.rawText = read.text || '';
    I.ocrMeta = { confidence: read.confidence, elapsedMs: read.elapsedMs, width: read.width, height: read.height, label: read.label };
    I.variant = read.variant;
    I.psm = read.psm;
  }

  async function runRecognition() {
    const I = currentI();
    if (!I.img) { A.toast('Load a screenshot first.', 'error'); return; }
    if (I.status === 'working') return;
    I.status = 'working'; I.progress = 0.03; I.statusText = 'Loading OCR core…'; I.error = ''; I.message = null;
    I.ocrReads = null; I.readIndex = 0;
    if (!ocrHandlerBound) { OCR.setProgressHandler(handleOcrProgress); ocrHandlerBound = true; }
    renderImport();
    try {
      const reads = await OCR.recognizePasses(I.img, {
        mode: I.mode, crop: I.crop,
        onPass: p => {
          I.statusText = 'Reading text… (' + (p.index + 1) + ' of ' + p.total + ': ' + p.label + ')';
          I.progress = Math.min(0.95, 0.15 + (0.8 * p.index) / p.total);
          const bar = document.getElementById('ocrBar'), pctEl = document.getElementById('ocrPct');
          if (bar) bar.style.width = Math.round(I.progress * 100) + '%';
          if (pctEl) pctEl.textContent = Math.round(I.progress * 100) + '%';
        },
      });
      // Score every read by how well it parses, then keep the best one.
      const scored = reads.map(read => {
        const parsed = I.mode === 'gear'
          ? P.parseGear(read.text, { defaultSlot: 'helm' })
          : P.parseSheet(read.text, { classId: A.state.classId });
        const score = I.mode === 'gear' ? scoreGearRead(parsed, read) : scoreSheetRead(parsed, read);
        return { ...read, parsed, score };
      }).sort((a, b) => b.score - a.score);
      I.ocrReads = scored;
      applyRead(I, 0);
      I.status = 'done'; I.progress = 1; I.statusText = 'Done';
      parseCurrent();
    } catch (err) {
      console.error(err);
      I.status = 'error'; I.error = 'OCR failed: ' + (err && err.message ? err.message : String(err)) + '. You can still paste the tooltip text manually below.';
      renderImport();
    }
  }

  function pendingFromParsed(parsed) {
    const it = A.itemBaseMath(parsed.item || parsed);
    it.stats = { ...(parsed.item ? parsed.item.stats : parsed.stats) || {} };
    if (it.stats.weaponDps == null) it.stats.weaponDps = E.num(it.stats.weaponDps) || 0;
    else it.stats.weaponDps = E.num(it.stats.weaponDps);
    // Remove zero weapon DPS on non-weapons so it doesn't clutter the stat list.
    if (!it.stats.weaponDps) delete it.stats.weaponDps;
    it.multipliers = E.clone(parsed.item ? parsed.item.multipliers || [] : parsed.multipliers || []);
    it.otherStats = E.clone(parsed.item ? parsed.item.otherStats || [] : []);
    it.rarity = A.RARITIES.includes(it.rarity) ? it.rarity : (it.rarity || 'Legendary');
    if (!E.getSlot(it.slot)) it.slot = 'helm';
    if (!E.getSlot(it.naturalSlot)) it.naturalSlot = it.slot;
    if (!A.WEAPON_SLOTS.includes(it.naturalSlot)) it.twoHanded = false;
    it.compareSlot = it.twoHanded ? 'mainhand' : (it.slot || 'helm');
    return it;
  }

  function parseCurrent(shouldRender) {
    const I = currentI();
    const raw = (I.rawText || '').trim();
    I.message = null;
    if (!raw) {
      I.gearResult = null; I.pendingItem = null; I.result = null; I.pendingSheet = null;
      if (shouldRender !== false) renderImport();
      return;
    }
    if (I.mode === 'gear') {
      const r = P.parseGear(raw, { defaultSlot: 'helm' });
      I.gearResult = r;
      I.pendingItem = pendingFromParsed(r);
      I.pendingSheet = null; I.result = null;
    } else {
      const r = P.parseSheet(raw, { classId: A.state.classId });
      I.result = r;
      const values = {}, enabled = {};
      for (const f of r.found || []) { if (f.key === 'mainStat' || E.SHEET_STATS.includes(f.key)) { values[f.key] = E.num(f.value); enabled[f.key] = true; } }
      for (const [k, v] of Object.entries(r.sheet || {})) { if (values[k] == null) { values[k] = E.num(v); enabled[k] = true; } }
      I.sheetWeaponDps = values.weaponDps == null ? null : E.num(values.weaponDps);
      // Weapon DPS comes from the equipped weapon tooltip(s), not from the character sheet baseline.
      // Ignore the sheet's Weapon Damage row when a weapon is already entered so future weapon swaps
      // still move the DPS index by the full weapon difference.
      const equippedWeaponDps = E.computeDerived(A.state).gear.weaponDps;
      if (equippedWeaponDps > 0 && values.weaponDps != null) {
        delete values.weaponDps; delete enabled.weaponDps;
        r.warnings = (r.warnings || []).concat(['Weapon DPS was ignored because an equipped weapon already supplies ' + E.fmtInt(equippedWeaponDps) + ' DPS. Update the weapon on the Gear tab if needed.']);
      }
      I.pendingSheet = Object.keys(values).length ? { values, enabled } : null;
      I.pendingItem = null; I.gearResult = null;
    }
    if (shouldRender !== false) renderImport();
    A.updateChrome();
  }

  async function loadImportFile(file, name) {
    if (!file) return;
    A.setTab('import');
    const I = currentI();
    if (I.img && I.img.revoke) { try { I.img.revoke(); } catch (e) { /* ignore */ } }
    Object.assign(I, {
      mode: I.mode || 'gear', fileName: name || file.name || 'screenshot.png', crop: { x: 0, y: 0, w: 1, h: 1 },
      rawText: '', result: null, pendingItem: null, gearResult: null, pendingSheet: null, ocrMeta: null,
      ocrReads: null, readIndex: 0, sheetWeaponDps: null,
      status: 'idle', progress: 0, statusText: '', error: '', message: null,
    });
    try {
      I.img = await OCR.fileToImage(file);
    } catch (err) {
      I.img = null; I.status = 'error'; I.error = err.message || 'Could not read that image.';
      renderImport(); return;
    }
    renderImport();
    setTimeout(() => { runRecognition(); }, 60);
  }

  /* ======================= Event binding ======================= */
  function bindImport() {
    bindCropper();
    const I = currentI();

    const fileInput = document.getElementById('importFileInput');
    if (fileInput) fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0]; fileInput.value = '';
      if (f) A.loadImportFile(f, f.name);
    });

    const drop = document.getElementById('dropzone');
    if (drop) {
      drop.addEventListener('click', e => { if (!e.target.closest('button')) { const fi = document.getElementById('importFileInput'); if (fi) fi.click(); } });
      drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const fi = document.getElementById('importFileInput'); if (fi) fi.click(); } });
      drop.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); drop.classList.add('dragging'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
      drop.addEventListener('drop', e => {
        e.preventDefault(); e.stopPropagation(); drop.classList.remove('dragging');
        const files = e.dataTransfer && e.dataTransfer.files;
        const f = files && Array.from(files).find(x => /^image\//i.test(x.type));
        if (f) A.loadImportFile(f, f.name); else A.toast('That drop did not contain an image file.', 'error');
      });
    }

    const raw = document.getElementById('rawText');
    if (raw) {
      raw.addEventListener('input', () => { currentI().rawText = raw.value; });
      raw.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); parseCurrent(); }
      });
    }

    const variantSel = $('[data-imp="variant"]');
    if (variantSel) variantSel.addEventListener('change', () => { currentI().variant = variantSel.value; });
    const psmSel = $('[data-imp="psm"]');
    if (psmSel) psmSel.addEventListener('change', () => { currentI().psm = psmSel.value; });

    // Click delegation for buttons (bound once; #view persists across renders)
    if (viewClickBound) return;
    viewClickBound = true;
    const view = $('#view');
    view.addEventListener('click', e => {
      const btn = e.target.closest('[data-imp]');
      if (!btn || btn.disabled) return;
      const act = btn.dataset.imp, I2 = currentI();
      if (act === 'pick-file') { const fi = document.getElementById('importFileInput'); if (fi) fi.click(); }
      else if (act === 'paste-image') pasteFromClipboard();
      else if (act === 'mode') {
        if (I2.mode === btn.dataset.mode) return;
        I2.mode = btn.dataset.mode; I2.message = null; I2.pendingItem = null; I2.gearResult = null; I2.pendingSheet = null; I2.result = null;
        I2.ocrReads = null; I2.readIndex = 0;
        if (I2.img) { I2.rawText = ''; I2.ocrMeta = null; I2.status = 'idle'; renderImport(); }
        else if (I2.rawText) parseCurrent(); else renderImport();
      } else if (act === 'reset-crop') { I2.crop = { x: 0, y: 0, w: 1, h: 1 }; renderImport(); }
      else if (act === 'recognize') runRecognition();
      else if (act === 'ocr-read') { applyRead(I2, Number(btn.dataset.index)); parseCurrent(); }
      else if (act === 'parse') parseCurrent();
      else if (act === 'sample') {
        I2.mode = 'gear';
        I2.rawText = btn.dataset.sample === 'weapon' ? DEMO.SAMPLE_WEAPON_TEXT : DEMO.SAMPLE_GEAR_TEXT;
        I2.message = null; parseCurrent();
        if (btn.dataset.sample === 'sheet') { I2.mode = 'sheet'; I2.rawText = DEMO.SAMPLE_SHEET_TEXT; parseCurrent(); }
      } else if (act === 'dismiss-message') {
        I2.message = null; I2.rawText = ''; I2.pendingItem = null; I2.pendingSheet = null; I2.gearResult = null; I2.result = null;
        if (I2.img && I2.img.revoke) { try { I2.img.revoke(); } catch (err) { /* ignore */ } }
        I2.img = null; I2.fileName = ''; I2.crop = { x: 0, y: 0, w: 1, h: 1 }; I2.ocrMeta = null; I2.ocrReads = null; I2.readIndex = 0; I2.status = 'idle'; I2.error = '';
        renderImport(); A.updateChrome();
      } else if (act === 'apply-sheet') applySheet();
      else if (act === 'equip-pending') savePending('equip');
      else if (act === 'bag-pending') savePending('bag');
      else if (I2.pendingItem) handleGearPreviewAction(act, btn);
    });
  }

  async function pasteFromClipboard() {
    try {
      if (!navigator.clipboard || !navigator.clipboard.read) throw new Error('Clipboard images are not available in this browser.');
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find(t => /^image\//i.test(t));
        if (type) { const blob = await item.getType(type); await loadImportFile(new File([blob], 'clipboard.png', { type }), 'clipboard.png'); return; }
      }
      A.toast('No image found on the clipboard. Copy a screenshot first, or press Ctrl+V.', 'error');
    } catch (err) {
      A.toast('Clipboard button was blocked — click the page and press Ctrl+V to paste your screenshot.', 'info');
    }
  }

  function handleGearPreviewAction(act, btn) {
    const I = currentI(), it = I.pendingItem, cls = E.getClass(A.state.classId);
    if (!it) return;
    if (act === 'add-pstat') {
      const sel = document.getElementById('pAddStat'); if (!sel) return;
      const key = sel.value;
      if (it.stats[key] == null) it.stats[key] = key === 'weaponDps' ? 1000 : (key === 'life' || key === 'armor') ? 500 : 5;
      renderImport(); return;
    }
    if (act === 'remove-pstat') { delete it.stats[btn.dataset.key]; renderImport(); return; }
    if (act === 'remove-other') { it.otherStats.splice(Number(btn.dataset.index), 1); renderImport(); return; }
    if (act === 'add-pmult') { it.multipliers.push({ name: 'Critical Strike Damage Multiplier', bucket: 'crit', value: 20 }); renderImport(); return; }
    if (act === 'remove-pmul' || act === 'remove-pmult') { it.multipliers.splice(Number(btn.dataset.index), 1); renderImport(); return; }
    if (act === 'add-aspect-mult') {
      const s = P.suggestAspectMultipliers(it.aspectText || '')[Number(btn.dataset.index)];
      if (!s) return;
      it.multipliers.push({ name: (it.name || 'Item') + ' — power', bucket: s.bucket, value: s.value });
      renderImport();
      return;
    }
  }

  function applySheet() {
    const I = currentI(), ps = I.pendingSheet;
    if (!ps) return;
    const sheet = {}, keys = [];
    for (const [k, v] of Object.entries(ps.values)) {
      if (ps.enabled[k] === false) continue;
      const n = E.num(v);
      if (!isFinite(n)) continue;
      sheet[k] = n; keys.push(k);
    }
    if (!keys.length) { A.toast('Check at least one stat to apply.', 'error'); return; }
    let next;
    try { next = E.applySheetImport(A.state, sheet, { sheetWeaponDps: I.sheetWeaponDps }); } catch (err) { A.toast('Could not apply stats: ' + err.message, 'error'); return; }
    next.demo = false;
    I.message = {
      title: 'Applied ' + keys.length + ' stat' + (keys.length === 1 ? '' : 's') + ' to your build.',
      body: 'Your non-gear baseline was recalculated for those stats, so gear swaps keep working correctly. Stats that were not detected or were unchecked kept their previous values.',
      actions: [{ label: 'Back to Import Studio', primary: false, goto: 'import' }, { label: 'Open Overview', primary: true, goto: 'overview' }, { label: 'Review Build & Stats', goto: 'build' }],
    };
    I.pendingSheet = null; I.result = null;
    A.replaceState(next, I.message.title + ' Missing or unchecked stats were left unchanged.', 'success');
  }

  function savePending(mode) {
    const I = currentI(), it = I.pendingItem;
    if (!it) return;
    const slot = E.getSlot(it.compareSlot) ? it.compareSlot : (it.slot || 'helm');
    if (mode === 'bag') {
      const c = A.addToBag(it, slot, 'import');
      I.message = {
        title: 'Saved to Upgrade Lab bag.',
        body: '"' + c.name + '" is now a candidate for ' + A.slotLabel(slot) + '. Compare it live against your equipped ' + A.slotLabel(slot).toLowerCase() + ' or equip it from the lab.',
        actions: [{ label: 'Open Upgrade Lab', primary: true, goto: 'lab' }, { label: 'Open Overview', goto: 'overview' }],
      };
      I.pendingItem = null; I.gearResult = null;
      A.state.candidates = A.state.candidates || [];
      A.state.candidates = [c, ...A.state.candidates.filter(x => x !== c)];
      A.LAB.selectedId = c.id;
      A.commit('Saved "' + c.name + '" to the Upgrade Lab bag.', 'success');
      return;
    }
    const out = A.equipNewItem(it, slot);
    I.message = {
      title: 'Equipped ' + out.item.name + '.',
      body: (out.replaced ? 'The previous ' + A.slotLabel(slot) + ' (' + out.replaced.name + ') was moved to the Upgrade Lab bag so you can swap back.' : 'The ' + A.slotLabel(slot) + ' slot was empty.') + ' Your stats, overview and candidate comparisons have been recalculated.',
      actions: [{ label: 'Open Overview', primary: true, goto: 'overview' }, { label: 'Open Upgrade Lab', goto: 'lab' }, { label: 'View Gear', goto: 'gear' }],
    };
    I.pendingItem = null; I.gearResult = null;
    A.state.demo = false;
    A.commit('Equipped ' + out.item.name + ' to ' + A.slotLabel(slot) + '.', 'success');
  }

  // Preview form editing (delegated on #importResult so it survives partial renders)
  document.addEventListener('change', e => {
    const I = currentI(), it = I && I.pendingItem, ps = I && I.pendingSheet;
    const el = e.target;
    if (!el || !el.closest('#importResult')) return;
    if (it && el.matches('[data-pfield]')) {
      const f = el.dataset.pfield;
      if (f === 'name' || f === 'rarity' || f === 'aspectName' || f === 'aspectText') it[f] = el.value;
      else if (f === 'naturalSlot') {
        it.naturalSlot = el.value;
        if (it.naturalSlot !== 'mainhand') it.twoHanded = false;
        it.compareSlot = it.twoHanded ? 'mainhand' : (it.naturalSlot === 'ring' ? 'ring1' : it.naturalSlot);
        if (A.WEAPON_SLOTS.includes(it.naturalSlot) && !it.stats.weaponDps) it.stats.weaponDps = 1000;
        if (!A.WEAPON_SLOTS.includes(it.naturalSlot)) delete it.stats.weaponDps;
        renderImport(); return;
      } else if (f === 'compareSlot') {
        it.compareSlot = el.value;
        if (it.compareSlot === 'mainhand' && A.WEAPON_SLOTS.includes(it.naturalSlot || '')) { /* keep twoHanded choice */ }
        renderImport(); return;
      } else if (f === 'twoHanded') {
        it.twoHanded = el.checked;
        if (it.twoHanded) it.compareSlot = 'mainhand';
        renderImport(); return;
      } else if (f === 'masterworked') {
        it.masterworked = el.checked;
        it.masterwork = el.checked ? 12 : 0;
        if (!el.checked) it.orange = null;
        renderImport(); return;
      } else if (['itemPower', 'armor', 'sockets'].includes(f)) it[f] = Math.max(0, E.num(el.value));
    } else if (it && el.matches('[data-pstat-tempered]')) {
      const key = el.dataset.pstatTempered;
      if (el.checked) {
        it.tempered = { key, value: it.tempered && it.tempered.key === key ? it.tempered.value : E.num(it.stats[key]) };
      } else if (it.tempered && it.tempered.key === key) {
        it.tempered = null;
      }
      renderImport(); return;
    } else if (it && el.matches('[data-ptempered-value]')) {
      if (!it.tempered || it.tempered.key !== el.dataset.ptemperedValue) return;
      it.tempered.value = Math.max(0, E.num(el.value));
      renderImport(); return;
    } else if (it && el.matches('[data-pstat-orange]')) {
      const key = el.dataset.pstatOrange;
      it.orange = el.checked ? key : (it.orange === key ? null : it.orange);
      renderImport(); return;
    } else if (it && el.matches('[data-pstat]')) {
      const key = el.dataset.pstat;
      const v = parseFloat(el.value);
      if (key === 'weaponDps') {
        if (!isFinite(v) || v <= 0) delete it.stats.weaponDps; else it.stats.weaponDps = v;
      } else {
        it.stats[key] = isFinite(v) ? v : 0;
      }
    } else if (it && el.matches('[data-pmult]')) {
      const i = Number(el.dataset.index), f = el.dataset.pmult;
      if (!it.multipliers[i]) return;
      if (f === 'value') it.multipliers[i].value = E.num(el.value); else it.multipliers[i][f] = el.value;
    } else if (ps && el.matches('[data-sheet-toggle]')) {
      ps.enabled[el.dataset.sheetToggle] = el.checked;
      const k = Object.keys(ps.enabled).filter(x => ps.enabled[x] !== false).length;
      const btn = document.querySelector('[data-imp="apply-sheet"]');
      if (btn) { btn.disabled = !k; btn.textContent = 'Apply ' + k + ' checked stat' + (k === 1 ? '' : 's') + ' to build'; }
    } else if (ps && el.matches('[data-sheet-value]')) {
      const k = el.dataset.sheetValue;
      const v = parseFloat(el.value);
      if (isFinite(v)) ps.values[k] = v;
    }
  });

  A.registerTab('import', renderImport);
  A.loadImportFile = loadImportFile;
  A.redrawCropper = drawCropper;

  // Keep OCR progress handler wired even before the first run.
  OCR.setProgressHandler(handleOcrProgress);
  ocrHandlerBound = true;
})();
