/* Diablo IV Gear & Stats — app core: state, persistence, shared UI helpers, tab registry. */
(function () {
  'use strict';

  const E = window.D4Engine, P = window.D4Parser, DATA = window.D4_DATA, DEMO = window.D4Demo, OCR = window.D4OCR;
  const view = document.getElementById('view');
  const nav = document.getElementById('mainNav');
  if (!E || !P || !DATA || !DEMO || !OCR) {
    view.innerHTML = '<div class="empty-state"><h2>Scripts did not load</h2><p>Run the dashboard through <code>start_dashboard.bat</code> (or serve the folder over HTTP) and reload.</p></div>';
    return;
  }

  const STORAGE_KEY = 'd4gs_state_v1';
  const RARITIES = ['Legendary', 'Unique', 'Mythic Unique', 'Rare', 'Magic', 'Common'];
  const WEAPON_SLOTS = ['mainhand', 'offhand', 'ranged'];
  const RARITY_ORDER = { 'Mythic Unique': 0, 'Unique': 1, 'Legendary': 2, 'Rare': 3, 'Magic': 4, 'Common': 5 };
  const BUCKETS = [
    { id: 'global', label: 'Global [x]' }, { id: 'crit', label: 'Crit bucket [x]' },
    { id: 'vuln', label: 'Vulnerable bucket [x]' }, { id: 'elite', label: 'Elite damage [x]' },
  ];
  const ATTR_LABELS = { str: 'Strength', dex: 'Dexterity', int: 'Intelligence', will: 'Willpower', allStats: 'All Stats', mainStat: 'Main Stat' };
  const ICONS = {
    overview: '<path d="M3 17l5-6 4 3 6-8"/><path d="M3 21h18"/>',
    gear: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>',
    build: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
    import: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4A2 2 0 0019 18l-5-9V3"/><path d="M7.5 15h9"/>',
    reference: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19a2 2 0 012-2h13"/><path d="M8 7h7M8 11h5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 000-7.8z"/>',
    spark: '<path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  };

  let S = null;
  let activeTab = 'overview';
  const TABS = {};
  const GEAR = { selectedSlot: 'mainhand' };
  const LAB = { selectedId: null };
  const REF = { cls: 'all', q: '' };
  let IMPORT = freshImport('gear');
  function freshImport(mode) {
    return {
      mode: mode || 'gear', img: null, fileName: '', crop: { x: 0, y: 0, w: 1, h: 1 }, variant: 'soft', psm: '6',
      rawText: '', result: null, pendingItem: null, gearResult: null, pendingSheet: null,
      ocrMeta: null, ocrReads: null, readIndex: 0, sheetWeaponDps: null, status: 'idle', progress: 0, statusText: '', error: '', message: '',
    };
  }

  /* ---------- Small helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  function escAttr(v) { return esc(v).replace(/`/g, '&#96;'); }
  function svgIcon(name, size) {
    const s = size || 18;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function rarityClass(r) { return String(r || 'Legendary').toLowerCase().replace(/[^a-z]+/g, '-'); }
  function rarityPill(r) { return '<span class="rarity-pill rarity-' + rarityClass(r) + '">' + esc(r || 'Legendary') + '</span>'; }
  function slotLabel(id) { const s = E.getSlot(id); return s ? s.name : (id || 'Slot'); }
  function fmtNumInput(v) {
    const n = E.num(v);
    if (!isFinite(n)) return '0';
    return String(Math.round(n * 100) / 100);
  }
  function fmtStat(key, value, cls) {
    const n = E.num(value);
    if (key === 'mainStat') return E.fmtInt(n);
    if (key === 'lifePct') return E.round(n, 1) + '%';
    const meta = E.statMeta(key, cls);
    if (meta.suffix === '%') return (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
    if (['life', 'armor', 'resAll', 'weaponDps'].includes(key) || E.RES_KEYS.includes(key)) return E.fmtInt(n);
    if (['str', 'dex', 'int', 'will', 'allStats'].includes(key)) return E.fmtInt(n);
    return (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
  }
  function signed(v, digits) { const n = E.round(v, digits == null ? 1 : digits); return (n > 0 ? '+' : '') + n.toLocaleString('en-US', { maximumFractionDigits: digits == null ? 1 : digits }); }
  function itemStatLabel(key, cls) {
    if (ATTR_LABELS[key]) return ATTR_LABELS[key] === 'Main Stat' ? (cls ? cls.primaryLabel : 'Main Stat') : ATTR_LABELS[key];
    if (key === 'lifePct') return 'Maximum Life %';
    if (key === 'resAll') return 'All Resistances';
    if (key === 'weaponDps') return 'Weapon DPS';
    if (!E.STAT_META[key]) return key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
    return E.statMeta(key, cls).label;
  }
  function itemStatStep(key, cls) {
    if (ATTR_LABELS[key] || key === 'weaponDps' || key === 'resAll') return 1;
    if (key === 'lifePct') return 0.1;
    return E.statMeta(key, cls).step || 1;
  }
  // Stats in a nice editing order for item editors.
  function statSortIndex(key) {
    if (key === 'weaponDps') return 0;
    if (['str', 'dex', 'int', 'will', 'allStats'].includes(key)) return 1;
    if (['mainStat'].includes(key)) return 2;
    const idx = E.SHEET_STATS.indexOf(key);
    if (idx >= 0) return 10 + idx;
    if (key === 'lifePct') return 80;
    if (key === 'resAll') return 40;
    return 90;
  }
  function sortedStatEntries(stats) {
    return Object.entries(stats || {}).sort((a, b) => statSortIndex(a[0]) - statSortIndex(b[0]) || a[0].localeCompare(b[0]));
  }
  function statAddOptions(cls) {
    const built = [
      { v: 'str', l: 'Strength' }, { v: 'dex', l: 'Dexterity' }, { v: 'int', l: 'Intelligence' }, { v: 'will', l: 'Willpower' },
      { v: 'allStats', l: 'All Stats' }, { v: 'weaponDps', l: 'Weapon DPS' },
    ];
    const seen = new Set(built.map(o => o.v));
    for (const k of [...E.SHEET_STATS, 'lifePct', 'resAll']) {
      if (seen.has(k) || k === 'mainStat') continue;
      seen.add(k);
      built.push({ v: k, l: k === 'lifePct' ? 'Maximum Life %' : k === 'resAll' ? 'All Resistances' : E.statMeta(k, cls).label });
    }
    return built;
  }

  // Digest an item into canonical stats for display / diff tables (armor is base + affix; attributes map to main stat).
  function comparableStats(item, cls) {
    const out = {};
    if (!item) return out;
    const st = item.stats || {};
    if (E.num(st.weaponDps)) out.weaponDps = E.num(st.weaponDps);
    const armor = E.num(item.armor) + E.num(st.armor);
    if (armor) out.armor = armor;
    for (const [k, raw] of Object.entries(st)) {
      const v = E.num(raw);
      if (!v || k === 'weaponDps' || k === 'armor') continue;
      let key = k;
      if (k === 'allStats' || k === cls.primary) key = 'mainStat';
      else if (['str', 'dex', 'int', 'will'].includes(k)) continue; // off-class attribute
      out[key] = E.num(out[key]) + v;
    }
    return out;
  }
  function itemDisplayLines(item, cls) {
    const rows = [];
    if (!item) return rows;
    if (item.stats && E.num(item.stats.weaponDps)) rows.push({ key: 'weaponDps', label: 'Weapon DPS', value: E.fmtInt(item.stats.weaponDps) });
    if (E.num(item.armor)) rows.push({ key: 'baseArmor', label: 'Item Armor', value: E.fmtInt(item.armor) });
    for (const [k, v] of sortedStatEntries(item.stats)) {
      if (k === 'weaponDps') continue;
      rows.push({ key: k, label: itemStatLabel(k, cls), value: fmtStat(k, v, cls) });
    }
    return rows;
  }
  function itemKeySummary(item, cls) {
    if (!item) return 'Empty slot';
    const bits = [];
    if (item.stats && E.num(item.stats.weaponDps)) bits.push(E.fmtInt(item.stats.weaponDps) + ' DPS');
    else if (E.num(item.armor)) bits.push(E.fmtInt(item.armor) + ' Armor');
    const entries = sortedStatEntries(item.stats).filter(([k]) => k !== 'weaponDps');
    const clsKey = cls.primary;
    const ordered = entries.slice().sort((a, b) => {
      const rank = k => k === clsKey || k === 'allStats' ? 0 : ['critChance', 'critDamage', 'attackSpeed', 'life'].includes(k) ? 1 : 2;
      return rank(a[0]) - rank(b[0]);
    });
    for (const [k, v] of ordered.slice(0, 2)) bits.push(itemStatLabel(k, cls) + ' ' + fmtStat(k, v, cls));
    return bits.join(' · ') || 'No modeled stats';
  }
  function itemBaseMath(item) {
    const rows = E.statRowsFor(item);
    const stats = E.statsFromRows(rows, item.stats);
    return {
      id: item.id, name: item.name || 'Unnamed item', rarity: item.rarity || 'Legendary',
      slot: item.slot, naturalSlot: item.naturalSlot || item.slot, compareSlot: item.compareSlot || item.slot,
      itemPower: E.num(item.itemPower), armor: E.num(item.armor), masterwork: E.num(item.masterwork),
      stats, statRows: rows, multipliers: E.clone(item.multipliers || []), aspectName: item.aspectName || '',
      tempered: item.tempered && item.tempered.key ? { key: item.tempered.key, value: E.num(item.tempered.value) } : null,
      masterworked: !!item.masterworked, orange: item.orange || null,
      aspectText: item.aspectText || '', sockets: E.num(item.sockets), notes: item.notes || '', twoHanded: !!item.twoHanded,
      source: item.source || 'manual', otherStats: E.clone(item.otherStats || []),
    };
  }

  /* ---------- State ---------- */
  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return DEMO.makeDemoState();
    const s = Object.assign(DEMO.makeBlankState(), raw);
    s.baseline = Object.assign(E.zeroStats(), raw.baseline || {});
    for (const k of E.ZERO_STATS) s.baseline[k] = E.num(s.baseline[k]);
    s.gear = {};
    if (raw.gear && typeof raw.gear === 'object') {
      for (const slot of DATA.slots) {
        const it = raw.gear[slot.id];
        if (it && typeof it === 'object') {
          const n = itemBaseMath(it);
          n.slot = slot.id;
          s.gear[slot.id] = n;
        }
      }
    }
    s.talisman = Object.assign(E.seedTalisman(), raw.talisman || {});
    s.talisman.charms = Object.assign({}, raw.talisman && raw.talisman.charms || {});
    s.talisman.jewelry = Object.assign({}, raw.talisman && raw.talisman.jewelry || {});
    s.talisman.uptime = Object.assign({}, raw.talisman && raw.talisman.uptime || {});
    s.multipliers = Array.isArray(raw.multipliers) ? raw.multipliers.map(m => ({
      id: m.id || E.newId('m'), name: m.name || 'Multiplier', bucket: m.bucket || 'global',
      value: E.num(m.value), uptime: m.uptime == null ? 100 : E.num(m.uptime), enabled: m.enabled !== false,
    })) : [];
    s.model = Object.assign({ vulnUptime: 100 }, raw.model || {});
    s.model.vulnUptime = E.clamp(E.num(s.model.vulnUptime), 0, 100);
    s.calibration = raw.calibration && typeof raw.calibration === 'object' ? {
      at: E.num(raw.calibration.at) || null,
      gearSlots: E.num(raw.calibration.gearSlots),
      emptySlots: Array.isArray(raw.calibration.emptySlots) ? raw.calibration.emptySlots.filter(id => E.getSlot(id)) : [],
      talismanUsed: E.num(raw.calibration.talismanUsed),
      weaponDps: raw.calibration.weaponDps == null ? null : E.num(raw.calibration.weaponDps),
      stats: Array.isArray(raw.calibration.stats) ? raw.calibration.stats : [],
    } : null;
    s.candidates = [];
    if (Array.isArray(raw.candidates)) {
      for (const c of raw.candidates) {
        if (!c || typeof c !== 'object') continue;
        const n = itemBaseMath(c);
        n.id = c.id || E.newId('cand');
        if (!E.getSlot(n.slot)) n.slot = n.compareSlot && E.getSlot(n.compareSlot) ? n.compareSlot : 'mainhand';
        n.naturalSlot = E.getSlot(n.naturalSlot) ? n.naturalSlot : n.slot;
        n.compareSlot = E.getSlot(n.compareSlot) ? n.compareSlot : n.slot;
        s.candidates.push(n);
      }
    }
    s.buildName = raw.buildName || 'New Build';
    s.classId = E.getClass(raw.classId).id;
    s.damageType = E.getDamageType(raw.damageType).id;
    s.level = 70;
    s.notes = raw.notes || '';
    s.demo = !!raw.demo;
    delete s.importDraft;
    return s;
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitizeState(JSON.parse(raw));
    } catch (e) { console.warn('Could not read saved state', e); }
    return DEMO.makeDemoState();
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); }
    catch (e) { console.warn('Could not save state', e); }
  }
  function derived() { return E.computeDerived(S); }

  function updateChrome() {
    const d = derived();
    const cls = d.class;
    const td = document.getElementById('topDps'), te = document.getElementById('topEhp'), tl = document.getElementById('topLife'), tc = document.getElementById('topClass');
    if (td) td.textContent = d.dps > 0 ? E.fmt(d.dps) : '—';
    if (te) te.textContent = d.ehp > 0 ? E.fmt(d.ehp) : '—';
    if (tl) tl.textContent = E.fmtInt(d.defense.life);
    if (tc) { tc.textContent = cls.name; tc.style.color = cls.color; }
    $$('.tab', nav).forEach(b => b.classList.toggle('active', b.dataset.tab === activeTab));
    const bagCount = document.getElementById('bagCount');
    if (bagCount) bagCount.textContent = String((S.candidates || []).length);
    const pip = document.getElementById('importPip');
    if (pip) pip.hidden = !(IMPORT.pendingItem || IMPORT.pendingSheet || IMPORT.status === 'working');
  }
  function renderActive() {
    const fn = TABS[activeTab] || TABS.overview;
    if (fn) fn();
    updateChrome();
  }
  function updateLive() { saveState(); updateChrome(); }
  function commit(message, tone) {
    saveState();
    renderActive();
    if (message) toast(message, tone);
  }
  function setTab(tab) {
    if (!tab || !document.querySelector('.tab[data-tab="' + tab + '"]')) return;
    activeTab = tab;
    renderActive();
    window.scrollTo(0, 0);
  }
  function toast(message, tone) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (tone || 'info');
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3400);
  }

  /* ---------- Shared gear mutations (caller commits) ---------- */
  function addToBag(item, slot, source) {
    const c = itemBaseMath(JSON.parse(JSON.stringify(item)));
    c.id = E.newId('cand');
    c.naturalSlot = E.getSlot(item.naturalSlot) ? item.naturalSlot : (slot || item.slot || 'mainhand');
    c.slot = slot || item.slot || c.naturalSlot;
    c.compareSlot = slot || item.compareSlot || c.slot;
    c.source = source || 'bag';
    S.candidates = S.candidates || [];
    S.candidates.unshift(c);
    return c;
  }
  function equipNewItem(item, slot) {
    const it = itemBaseMath(JSON.parse(JSON.stringify(item)));
    delete it.compareSlot;
    if (!E.getSlot(slot)) slot = it.slot || 'mainhand';
    it.slot = slot;
    it.naturalSlot = slot;
    if (it.twoHanded && slot !== 'mainhand') it.twoHanded = false;
    if (slot === 'offhand' && S.gear.mainhand && S.gear.mainhand.twoHanded) {
      addToBag(S.gear.mainhand, 'mainhand', 'replaced');
      delete S.gear.mainhand;
    }
    if (it.twoHanded && slot === 'mainhand' && S.gear.offhand) {
      addToBag(S.gear.offhand, 'offhand', 'replaced');
      delete S.gear.offhand;
    }
    const old = S.gear[slot];
    if (old) addToBag(old, slot, 'replaced');
    it.source = 'equipped';
    S.gear[slot] = it;
    return { replaced: old || null, item: it };
  }

  function initIcons() {
    $$('.tab-ic').forEach(el => { el.innerHTML = svgIcon(el.dataset.ic, 17); });
  }

  function handleFileForImport(file, name) {
    if (typeof App.loadImportFile === 'function') App.loadImportFile(file, name);
    else toast('Import Studio is not ready yet.', 'error');
  }

  const App = {
    // live getters
    get state() { return S; },
    get importDraft() { return IMPORT; },
    get activeTab() { return activeTab; },
    GEAR, LAB, REF, DATA, E, P, DEMO, OCR, WEAPON_SLOTS, RARITIES, RARITY_ORDER, BUCKETS, ATTR_LABELS,
    $, $$, esc, escAttr, svgIcon, rarityClass, rarityPill, slotLabel, fmtNumInput, fmtStat, signed,
    itemStatLabel, itemStatStep, statSortIndex, sortedStatEntries, statAddOptions, comparableStats, itemDisplayLines,
    itemKeySummary, itemBaseMath, loadState, sanitizeState, saveState, derived, updateChrome, renderActive, updateLive, commit, setTab, toast,
    addToBag, equipNewItem, freshImport, handleFileForImport,
    registerTab(name, fn) { TABS[name] = fn; },
    replaceState(next, message, tone) { S = next; commit(message, tone); },
    setImportDraft(patch) { Object.assign(IMPORT, patch); },
    resetImportDraft(mode) { if (IMPORT.img && IMPORT.img.revoke) IMPORT.img.revoke(); IMPORT = freshImport(mode || IMPORT.mode); updateChrome(); },
    resetLabUi() { LAB.selectedId = null; },
    resetGearUi() { GEAR.selectedSlot = 'mainhand'; },
    start() {
      S = loadState();
      initIcons();
      // Global navigation
      nav.addEventListener('click', e => {
        const b = e.target.closest('.tab[data-tab]');
        if (b) setTab(b.dataset.tab);
      });
      document.addEventListener('click', e => {
        const go = e.target.closest('[data-goto]');
        if (go && !go.disabled) { e.preventDefault(); setTab(go.dataset.goto); }
      });
      // JSON restore
      const jf = document.getElementById('jsonImportInput');
      if (jf) jf.addEventListener('change', async () => {
        const file = jf.files && jf.files[0]; jf.value = '';
        if (!file) return;
        try {
          const text = await file.text();
          const obj = JSON.parse(text);
          const looksLikeBuild = obj && typeof obj === 'object' && !Array.isArray(obj) &&
            ['gear', 'baseline', 'talisman', 'buildName', 'candidates', 'multipliers'].some(k => Object.prototype.hasOwnProperty.call(obj, k));
          if (!looksLikeBuild) throw new Error('this JSON does not look like a build export (missing gear, baseline, buildName...)');
          S = sanitizeState(obj);
          S.demo = !!obj.demo;
          LAB.selectedId = null; GEAR.selectedSlot = Object.keys(S.gear)[0] || 'mainhand';
          commit('Build loaded from ' + file.name + '.', 'success');
        } catch (err) { toast('That file is not a valid build export: ' + err.message, 'error'); }
      });
      // Paste screenshots anywhere
      document.addEventListener('paste', e => {
        const items = (e.clipboardData && e.clipboardData.items) || [];
        let file = null;
        for (const it of items) {
          if (it.kind === 'file' && /^image\//i.test(it.type)) { file = it.getAsFile(); break; }
        }
        if (!file) return;
        e.preventDefault();
        activeTab = 'import';
        handleFileForImport(file, file.name || 'pasted-image.png');
      });
      // Drop screenshots on the Import Studio dropzone is handled there; this catches drops elsewhere.
      document.addEventListener('dragover', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); });
      document.addEventListener('drop', e => {
        if (e.defaultPrevented) return;
        const files = e.dataTransfer && e.dataTransfer.files;
        if (!files || !files.length) return;
        const file = Array.from(files).find(f => /^image\//i.test(f.type));
        if (!file) return;
        e.preventDefault();
        activeTab = 'import';
        handleFileForImport(file, file.name || 'dropped-image.png');
      });
      // Redraw cropper on resize
      let rz = null;
      window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (typeof App.redrawCropper === 'function') App.redrawCropper(); }, 140); });
      // Initial render
      renderActive();
    },
  };
  window.D4App = App;
})();
