/* Diablo IV Gear & Stats — calculation engine.
   All formulas here are transparent approximations built for comparing gear,
   not a reproduction of Blizzard's internal combat code. */
(function (root, factory) {
  const api = factory(root.D4_DATA);
  root.D4Engine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis, function (DATA) {
  'use strict';

  const ARMOR_M = 10 / 9;
  const ARMOR_K = 5678; // level 70 constant (Maxroll)
  const RES_M = 10 / 9;
  const RES_K = 2000; // level 70 community approximation

  const RES_KEYS = ['resPhysical', 'resFire', 'resCold', 'resLightning', 'resPoison', 'resShadow'];
  const RES_TYPES = [
    { key: 'physical', stat: 'resPhysical', label: 'Physical' },
    { key: 'fire', stat: 'resFire', label: 'Fire' },
    { key: 'cold', stat: 'resCold', label: 'Cold' },
    { key: 'lightning', stat: 'resLightning', label: 'Lightning' },
    { key: 'poison', stat: 'resPoison', label: 'Poison' },
    { key: 'shadow', stat: 'resShadow', label: 'Shadow' },
  ];
  const DMG_KEYS = ['dmgPhysical', 'dmgFire', 'dmgCold', 'dmgLightning', 'dmgPoison', 'dmgShadow', 'dmgHoly'];

  const ZERO_STATS = [
    'weaponDps', 'attackSpeed', 'mainStat', 'critChance', 'critDamage', 'vulnerableDamage',
    'overpowerChance', 'overpowerDamage', 'allDamage', ...DMG_KEYS,
    'life', 'lifePct', 'armor', 'resAll', ...RES_KEYS,
    'dr', 'dodge', 'cdr', 'resourceCostReduction', 'luckyHit',
  ];

  const STAT_META = {
    weaponDps: { label: 'Weapon DPS', suffix: '', group: 'offense', step: 1, hint: 'Damage per second shown on your weapon. Dual wield averages Main Hand + Off-Hand; Ranged is used only when no melee weapon is entered.' },
    attackSpeed: { label: 'Attack Speed Bonus', suffix: '%', group: 'offense', step: 0.1, hint: 'Total attack speed bonus on the stat sheet.' },
    mainStat: { label: 'Main Stat', suffix: '', group: 'offense', step: 1, hint: 'Strength / Dexterity / Intelligence / Willpower depending on class.' },
    critChance: { label: 'Critical Strike Chance', suffix: '%', group: 'offense', step: 0.1, cap: 100 },
    critDamage: { label: 'Critical Strike Damage', suffix: '%', group: 'offense', step: 0.1, hint: 'Sheet total; includes the base 50%.' },
    vulnerableDamage: { label: 'Vulnerable Damage', suffix: '%', group: 'offense', step: 0.1, hint: 'Sheet total; includes the base 20%.' },
    overpowerChance: { label: 'Overpower Chance', suffix: '%', group: 'offense', step: 0.1, cap: 100 },
    overpowerDamage: { label: 'Overpower Damage', suffix: '%', group: 'offense', step: 0.1 },
    allDamage: { label: 'All Damage', suffix: '%', group: 'offense', step: 0.1, hint: 'Additive damage pool. Typed damage bonuses matching your build are added to it.' },
    dmgPhysical: { label: 'Physical Damage', suffix: '%', group: 'offense', step: 0.1 },
    dmgFire: { label: 'Fire Damage', suffix: '%', group: 'offense', step: 0.1 },
    dmgCold: { label: 'Cold Damage', suffix: '%', group: 'offense', step: 0.1 },
    dmgLightning: { label: 'Lightning Damage', suffix: '%', group: 'offense', step: 0.1 },
    dmgPoison: { label: 'Poison Damage', suffix: '%', group: 'offense', step: 0.1 },
    dmgShadow: { label: 'Shadow Damage', suffix: '%', group: 'offense', step: 0.1 },
    dmgHoly: { label: 'Holy Damage', suffix: '%', group: 'offense', step: 0.1 },
    life: { label: 'Maximum Life', suffix: '', group: 'defense', step: 10 },
    armor: { label: 'Armor', suffix: '', group: 'defense', step: 10 },
    dr: { label: 'Damage Reduction', suffix: '%', group: 'defense', step: 0.1, hint: 'Generic damage reduction from gear, paragon, buffs and Talisman.' },
    dodge: { label: 'Dodge Chance', suffix: '%', group: 'defense', step: 0.1, cap: 75 },
    resPhysical: { label: 'Physical Resistance', suffix: '', group: 'defense', step: 10 },
    resFire: { label: 'Fire Resistance', suffix: '', group: 'defense', step: 10 },
    resCold: { label: 'Cold Resistance', suffix: '', group: 'defense', step: 10 },
    resLightning: { label: 'Lightning Resistance', suffix: '', group: 'defense', step: 10 },
    resPoison: { label: 'Poison Resistance', suffix: '', group: 'defense', step: 10 },
    resShadow: { label: 'Shadow Resistance', suffix: '', group: 'defense', step: 10 },
    cdr: { label: 'Cooldown Reduction', suffix: '%', group: 'utility', step: 0.1 },
    resourceCostReduction: { label: 'Resource Cost Reduction', suffix: '%', group: 'utility', step: 0.1 },
    luckyHit: { label: 'Lucky Hit Chance', suffix: '%', group: 'utility', step: 0.1 },
  };

  const OFFENSE_SHEET_STATS = [
    'weaponDps', 'attackSpeed', 'mainStat', 'critChance', 'critDamage', 'vulnerableDamage',
    'overpowerChance', 'overpowerDamage', 'allDamage', ...DMG_KEYS,
  ];
  const DEFENSE_SHEET_STATS = ['life', 'armor', 'dr', 'dodge', ...RES_KEYS, 'cdr', 'resourceCostReduction', 'luckyHit'];
  const SHEET_STATS = [...OFFENSE_SHEET_STATS, ...DEFENSE_SHEET_STATS];

  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v == null) return 0;
    const n = parseFloat(String(v).replace(/,/g, '').replace(/%/g, ''));
    return isFinite(n) ? n : 0;
  }
  function round(n, d = 1) {
    const p = Math.pow(10, d);
    return Math.round((num(n) + Number.EPSILON) * p) / p;
  }
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function zeroStats() {
    const o = {};
    for (const k of ZERO_STATS) o[k] = 0;
    return o;
  }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function getClass(id) { return DATA.classes.find(c => c.id === id) || DATA.classes[0]; }
  function getSlot(id) { return DATA.slots.find(s => s.id === id) || null; }
  function getDamageType(id) { return DATA.damageTypes.find(d => d.id === id) || DATA.damageTypes[0]; }
  function getSeal(id) { return DATA.seals.find(s => s.id === id) || DATA.seals[0]; }
  function statMeta(key, cls) {
    const base = STAT_META[key] || { label: key, suffix: '', group: 'other', step: 1 };
    if (key === 'mainStat') return { ...base, label: (cls && cls.primaryLabel) || 'Main Stat' };
    return base;
  }
  function dmgKeyForType(type) { return 'dmg' + capitalize(type); }

  function baseSheetDefaults() {
    const s = zeroStats();
    s.critChance = 5;
    s.critDamage = 50;
    s.vulnerableDamage = 20;
    s.life = 1000;
    return s;
  }

  /* ---------- Gear contribution ---------- */
  function addItemToStats(out, item, cls) {
    if (!item || !item.stats) return;
    for (const [k, raw] of Object.entries(item.stats)) {
      const v = num(raw);
      if (!v) continue;
      if (k === cls.primary) out.mainStat += v;
      else if (k === 'allStats') out.mainStat += v;
      else if (k === 'str' || k === 'dex' || k === 'int' || k === 'will') continue; // off-class attributes
      else if (k === 'weaponDps') continue; // handled separately (dual wield averaging)
      else if (Object.prototype.hasOwnProperty.call(out, k)) out[k] += v;
      // Unknown keys are ignored by the model but remain on the item.
    }
  }

  function weaponDpsFromGear(gear) {
    const mh = gear && gear.mainhand ? num(gear.mainhand.stats && gear.mainhand.stats.weaponDps) : 0;
    const oh = gear && gear.offhand ? num(gear.offhand.stats && gear.offhand.stats.weaponDps) : 0;
    const ranged = gear && gear.ranged ? num(gear.ranged.stats && gear.ranged.stats.weaponDps) : 0;
    if (mh > 0 && oh > 0) return (mh + oh) / 2; // dual wield: sheet DPS averages both weapons
    return mh || oh || ranged || 0; // Ranged supplies the weapon DPS when no melee weapon is equipped
  }

  function gearContrib(state) {
    const cls = getClass(state.classId);
    const out = zeroStats();
    const gear = state.gear || {};
    for (const slot of DATA.slots) {
      const item = gear[slot.id];
      if (!item) continue;
      out.armor += num(item.armor); // base item armor (the tooltip's "1,620 Armor" line)
      addItemToStats(out, item, cls);
    }
    out.weaponDps = weaponDpsFromGear(gear);
    return out;
  }

  function gearMultipliers(state) {
    const out = [];
    const gear = state.gear || {};
    DATA.slots.forEach(slot => {
      const item = gear[slot.id];
      if (!item || !Array.isArray(item.multipliers)) return;
      item.multipliers.forEach((m, i) => {
        const v = num(m.value);
        if (!v) return;
        out.push({
          key: 'gear:' + slot.id + ':' + i, name: (item.name || 'Item') + ' — ' + (m.name || 'Multiplier'),
          bucket: m.bucket || 'global', value: v, up: 1, enabled: true, source: 'gear', note: 'Parsed from gear affix',
        });
      });
    });
    return out;
  }

  /* ---------- Talisman ---------- */
  function talismanResult(state) {
    const cls = getClass(state.classId);
    const t = state.talisman || {};
    const charms = t.charms || {};
    const jewelry = t.jewelry || {};
    const seal = getSeal(t.seal || 'legendary');
    const diamond = !!t.diamondMind;
    const sets = DATA.talismanSets.filter(s => s.class === cls.name || s.class === 'All Classes');
    const stats = zeroStats();
    const multipliers = [];
    const details = [];
    let used = 0;

    for (const set of sets) {
      const baseCount = Math.max(0, Math.floor(num(charms[set.id])));
      used += baseCount;
      const jewel = baseCount > 0 ? clamp(Math.floor(num(jewelry[set.id])), 0, 3) : 0;
      const count = baseCount + jewel;
      const tiers = [];
      let activeMax = 0;
      for (const tierKey of Object.keys(set.bonuses)) {
        const need = parseInt(tierKey, 10);
        if (!isFinite(need)) continue;
        const effectiveNeed = diamond ? Math.max(2, need - 1) : need;
        const b = set.bonuses[tierKey];
        const active = baseCount > 0 && count >= effectiveNeed;
        if (active) activeMax = Math.max(activeMax, need);
        const fx = [];
        if (active) {
          (b.fx || []).forEach((e, idx) => {
            const key = set.id + ':' + tierKey + ':' + idx;
            const override = t.uptime && typeof t.uptime[key] === 'number' ? t.uptime[key] : null;
            const up = clamp(override == null ? num(e.up) : override, 0, 1);
            if (e.k === 'stat') {
              const val = num(e.v) * up;
              if (Object.prototype.hasOwnProperty.call(stats, e.stat)) stats[e.stat] += val;
              fx.push({ key, kind: 'stat', stat: e.stat, value: num(e.v), up, effective: val, note: e.note || '', defaultUp: num(e.up) });
            } else if (e.k === 'mult') {
              const val = num(e.v);
              multipliers.push({
                key, name: set.name + ' ' + tierKey + 'pc', bucket: e.bucket || 'global',
                value: val, up, enabled: true, source: 'talisman', note: e.note || '',
              });
              fx.push({ key, kind: 'mult', bucket: e.bucket || 'global', value: val, up, effective: val * up, note: e.note || '', defaultUp: num(e.up) });
            }
          });
        }
        tiers.push({ tier: need, effectiveNeed, active, text: b.text || '', fx });
      }
      tiers.sort((a, b) => a.tier - b.tier);
      details.push({
        set, baseCount, jewelry: jewel, jewelryRaw: Math.max(0, Math.floor(num(jewelry[set.id]))),
        count, activeMax, tiers, active: baseCount > 0 && activeMax > 0,
      });
    }

    return {
      seal, diamond, sets: details, stats, multipliers,
      used, slots: seal.slots, over: used > seal.slots,
      classSetCount: sets.filter(s => s.class !== 'All Classes').length,
    };
  }

  /* ---------- Aggregate / derived ---------- */
  function aggregate(state) {
    const base = state.baseline || {};
    const gear = gearContrib(state);
    const tal = talismanResult(state);
    const agg = zeroStats();
    for (const k of ZERO_STATS) agg[k] = num(base[k]) + num(gear[k]) + num(tal.stats[k]);
    // Weapon DPS belongs to the equipped weapon. If a sheet was imported before the weapon was
    // entered, its weapon row was stored in the baseline; never add the two together.
    if (num(gear.weaponDps) > 0) agg.weaponDps = num(gear.weaponDps);

    const flatLife = num(base.life) + num(gear.life) + num(tal.stats.life);
    const lifePct = num(base.lifePct) + num(gear.lifePct) + num(tal.stats.lifePct);
    const life = Math.max(0, flatLife * (1 + lifePct / 100));
    const resAll = num(base.resAll) + num(gear.resAll) + num(tal.stats.resAll);
    const res = {};
    for (const rt of RES_TYPES) res[rt.key] = Math.max(0, agg[rt.stat] + resAll);

    agg.life = life;
    agg.lifePct = lifePct;
    agg.resAll = resAll;

    return { cls: getClass(state.classId), gear, tal, raw: agg, lifeFlat: flatLife, lifePct, resAll, res, agg };
  }

  function offenseFrom(totals, multipliers, damageType, vulnUptimePct) {
    const weaponDps = Math.max(0, num(totals.weaponDps));
    const mainStat = Math.max(0, num(totals.mainStat));
    const mainFactor = 1 + mainStat * 0.00125;

    const typedKey = dmgKeyForType(damageType || 'physical');
    const additivePct = Math.max(0, num(totals.allDamage) + num(totals[typedKey]));
    const additiveFactor = 1 + additivePct / 100;

    let critBucket = 0, vulnBucket = 0, eliteBucket = 0, globalFactor = 1;
    const activeMults = [];
    for (const m of multipliers || []) {
      const pct = num(m.value) * clamp(num(m.up), 0, 1) / 100;
      if (!pct) continue;
      if (m.bucket === 'crit') critBucket += pct;
      else if (m.bucket === 'vuln') vulnBucket += pct;
      else if (m.bucket === 'elite') eliteBucket += pct;
      else globalFactor *= (1 + pct);
      activeMults.push({ ...m, effectivePct: pct * 100 });
    }

    const cc = clamp(num(totals.critChance), 0, 100) / 100;
    const cd = Math.max(0, num(totals.critDamage)) / 100;
    const critFactor = 1 + cc * cd * (1 + critBucket);
    const critBase = { chance: cc * 100, damage: cd * 100, bucketBonus: critBucket * 100 };

    const vulnUptime = clamp(num(vulnUptimePct), 0, 100) / 100;
    const vd = Math.max(0, num(totals.vulnerableDamage)) / 100;
    const vulnFactor = 1 + vulnUptime * vd * (1 + vulnBucket);

    const eliteFactor = 1 + eliteBucket;
    const dps = weaponDps * mainFactor * additiveFactor * critFactor * vulnFactor * globalFactor * eliteFactor;
    const addFactor = weaponDps * mainFactor * additiveFactor * globalFactor;

    return {
      dps,
      weaponDps,
      mainStat,
      mainFactor,
      additivePct,
      typedKey,
      additiveFactor,
      critFactor,
      critBase,
      critChance: cc * 100,
      critDamage: cd * 100,
      critBucket: critBucket * 100,
      vulnFactor,
      vulnDamage: vd * 100,
      vulnUptime: vulnUptime * 100,
      vulnBucket: vulnBucket * 100,
      globalFactor,
      eliteFactor,
      activeMults,
      overpowerFactor: 1 + (clamp(num(totals.overpowerChance), 0, 100) / 100) * (Math.max(0, num(totals.overpowerDamage)) / 100),
    };
  }

  function defenseFrom(totals) {
    const life = Math.max(0, num(totals.life));
    const armor = Math.max(0, num(totals.armor));
    const armorDR = armor / (armor * ARMOR_M + ARMOR_K);
    const dr = clamp(num(totals.dr), 0, 95) / 100;
    const dodge = clamp(num(totals.dodge), 0, 75) / 100;
    const resDR = {};
    const byType = {};
    let sum = 0;
    let weakest = null;
    for (const rt of RES_TYPES) {
      const r = Math.max(0, num(totals.res ? totals.res[rt.key] : totals[rt.stat]));
      const rdr = r / (r * RES_M + RES_K);
      resDR[rt.key] = rdr;
      const ehp = life / Math.max(1e-9, (1 - armorDR) * (1 - rdr) * (1 - dr) * (1 - dodge));
      byType[rt.key] = { key: rt.key, label: rt.label, resistance: r, resDR: rdr, ehp };
      sum += ehp;
      if (!weakest || ehp < weakest.ehp) weakest = byType[rt.key];
    }
    const avgEhp = sum / RES_TYPES.length;
    return { life, armor, armorDR, resDR, byType, weakest, avgEhp, drPct: dr * 100, dodgePct: dodge * 100 };
  }

  function computeDerived(state) {
    const a = aggregate(state);
    const totals = a.agg;
    const customMults = (state.multipliers || []).map((m, i) => ({
      key: m.id || ('custom:' + i), name: m.name || 'Custom multiplier', bucket: m.bucket || 'global',
      value: num(m.value), up: m.enabled === false ? 0 : clamp(num(m.uptime == null ? 100 : m.uptime), 0, 100) / 100,
      enabled: m.enabled !== false, source: 'custom', note: m.note || '',
    }));
    const allMults = [...gearMultipliers(state), ...a.tal.multipliers, ...customMults];
    const vulnUptime = state.model && state.model.vulnUptime != null ? state.model.vulnUptime : 100;
    const off = offenseFrom(totals, allMults, state.damageType, vulnUptime);
    const def = defenseFrom(totals);
    return {
      class: a.cls, totals, raw: a.raw, gear: a.gear, talisman: a.tal,
      lifeFlat: a.lifeFlat, lifePct: a.lifePct, resAll: a.resAll, res: a.res,
      dps: off.dps, offense: off, defense: def,
      ehp: def.avgEhp, thresholds: { armorDR: def.armorDR },
    };
  }

  /* ---------- Baseline / sheet edits ---------- */
  function nonBaseline(state) {
    const gear = gearContrib(state);
    const tal = talismanResult(state);
    return { gear, tal, stats: tal.stats };
  }

  // Apply detected sheet totals. Missing fields are left untouched.
  // meta.sheetWeaponDps records the sheet's weapon row even when it is ignored because a weapon
  // is equipped, so the setup checklist can compare it with the entered weapon.
  function applySheetImport(state, sheet, meta) {
    const next = clone(state);
    const cls = getClass(state.classId);
    next.baseline = { ...(next.baseline || zeroStats()) };
    for (const k of ZERO_STATS) next.baseline[k] = num(next.baseline[k]);
    const { gear, stats: tstats } = nonBaseline(state);
    const nb = {};
    for (const k of ZERO_STATS) nb[k] = num(gear[k]) + num(tstats[k]);

    for (const k of SHEET_STATS) {
      if (sheet[k] == null) continue;
      const val = num(sheet[k]);
      if (k === 'weaponDps') {
        // Weapon DPS belongs to the equipped weapon(s), not to the non-gear baseline. Never store a
        // negative offset here: it would cancel out future weapon upgrades. Only use the sheet value
        // when no weapon DPS has been entered yet.
        next.baseline.weaponDps = nb.weaponDps > 0 ? 0 : val;
      } else if (k === 'life') {
        next.baseline.lifePct = 0;
        next.baseline.life = val / (1 + nb.lifePct / 100) - nb.life;
      } else if (RES_KEYS.includes(k)) {
        next.baseline.resAll = 0;
        next.baseline[k] = val - nb[k] - nb.resAll;
      } else {
        next.baseline[k] = val - nb[k];
      }
    }
    // Remember what the sheet was calibrated against. This is what lets the setup checklist
    // tell you later whether a newly added piece was already counted inside the sheet.
    const filled = Object.keys(next.gear || {});
    const tal = talismanResult(next);
    next.calibration = {
      at: Date.now(),
      gearSlots: filled.length,
      emptySlots: DATA.slots.filter(s => filled.indexOf(s.id) < 0).map(s => s.id),
      talismanUsed: num(tal.used),
      weaponDps: meta && meta.sheetWeaponDps != null ? num(meta.sheetWeaponDps) : (sheet.weaponDps == null ? null : num(sheet.weaponDps)),
      stats: Object.keys(sheet).filter(k => SHEET_STATS.includes(k)),
    };
    return next;
  }

  // Set one character-sheet total directly; recomputes only the non-gear baseline for that stat.
  function setCharacterTotal(state, key, value) {
    const next = clone(state);
    next.baseline = { ...(next.baseline || zeroStats()) };
    for (const k of ZERO_STATS) next.baseline[k] = num(next.baseline[k]);
    const { gear, stats: tstats } = nonBaseline(state);
    const nb = k => num(gear[k]) + num(tstats[k]);
    const val = num(value);

    if (key === 'weaponDps') {
      next.baseline.weaponDps = nb('weaponDps') > 0 ? 0 : val;
    } else if (key === 'life') {
      next.baseline.lifePct = 0;
      next.baseline.life = val / (1 + nb('lifePct') / 100) - nb('life');
    } else if (RES_KEYS.includes(key)) {
      next.baseline.resAll = 0;
      next.baseline[key] = val - nb(key) - nb('resAll');
    } else if (Object.prototype.hasOwnProperty.call(STAT_META, key)) {
      next.baseline[key] = val - nb(key);
    } else {
      throw new Error('Unknown sheet stat: ' + key);
    }
    return next;
  }

  /* ---------- Gear editing helpers ---------- */
  function newId(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function blankItem(slot, rarity) {
    return {
      id: newId('item'), name: 'New Item', rarity: rarity || 'Legendary', slot: slot || 'helm',
      itemPower: 900, armor: 0, masterwork: 0, stats: {}, aspectName: '', aspectText: '',
      sockets: 0, notes: '', twoHanded: false, source: 'manual',
    };
  }

  // An item can roll the same stat twice (two Life affixes, an innate roll plus a tempered one).
  // statRows keeps every affix as its own row; stats is the aggregate used by the model.
  function normalizeRows(rows) {
    if (!Array.isArray(rows)) return [];
    return rows.filter(r => r && r.key).map(r => ({
      key: r.key, value: num(r.value), tempered: !!r.tempered, orange: !!r.orange,
    }));
  }
  function rowsFromStats(item) {
    const rows = [];
    const stats = item.stats || {};
    const tempered = item.tempered && item.tempered.key ? item.tempered : null;
    for (const [key, raw] of Object.entries(stats)) {
      const v = num(raw);
      if (tempered && tempered.key === key) {
        const tv = Math.min(v, num(tempered.value));
        const rest = round(v - tv, 2);
        if (rest > 0) rows.push({ key, value: rest, tempered: false, orange: false });
        rows.push({ key, value: round(tv, 2), tempered: true, orange: false });
      } else {
        rows.push({ key, value: v, tempered: false, orange: false });
      }
    }
    if (item.orange) {
      const row = rows.find(r => r.key === item.orange);
      if (row) row.orange = true;
    }
    return rows;
  }
  function statsFromRows(rows, fallback) {
    const out = {};
    for (const r of normalizeRows(rows)) out[r.key] = round(num(out[r.key]) + num(r.value), 2);
    // Keep any stat that is not represented by a row (legacy data) rather than dropping it.
    for (const [k, v] of Object.entries(fallback || {})) {
      if (out[k] == null) out[k] = round(num(v), 2);
    }
    return out;
  }
  function statRowsFor(item) {
    if (item && Array.isArray(item.statRows)) return normalizeRows(item.statRows);
    return rowsFromStats(item || {});
  }
  function recalcItemStats(item) {
    item.statRows = statRowsFor(item);
    item.stats = statsFromRows(item.statRows, item.stats);
    item.tempered = null; // rows are the source of truth now
    item.orange = null;
    return item;
  }

  function normalizeItem(item) {
    const it = { ...item };
    it.statRows = statRowsFor(it);
    it.stats = statsFromRows(it.statRows, it.stats);
    it.itemPower = num(it.itemPower) || 0;
    it.armor = num(it.armor) || 0;
    it.masterwork = num(it.masterwork) || 0;
    it.sockets = num(it.sockets) || 0;
    it.twoHanded = !!it.twoHanded;
    return it;
  }

  // Returns { ok, message } when checking a candidate against the slot's current item.
  function equipConflict(state, candidate, slotId) {
    const slot = slotId || candidate.compareSlot || candidate.slot || 'mainhand';
    if (!getSlot(slot)) return 'Unknown slot.';
    if (slot === 'offhand' && state.gear && state.gear.mainhand && state.gear.mainhand.twoHanded) {
      return 'Your Main Hand is two-handed — it leaves no room for an Off-Hand.';
    }
    if (candidate && candidate.twoHanded && slot !== 'mainhand') {
      return 'Two-handed weapons belong in the Main Hand slot.';
    }
    if (candidate && candidate.twoHanded) {
      const nm = getSlot(candidate.naturalSlot || candidate.slot);
      if (nm && nm.id === 'ranged') return 'Ranged weapons go in the Ranged slot.';
    }
    return '';
  }

  function stateWithCandidate(state, candidate, slotId) {
    const next = clone(state);
    next.gear = next.gear || {};
    const slot = slotId || candidate.compareSlot || candidate.slot || 'mainhand';
    const item = normalizeItem(candidate);
    next.gear[slot] = item;
    if (candidate.twoHanded && slot === 'mainhand') delete next.gear.offhand;
    return next;
  }

  // Masterwork and tempers are investments/rolls, not properties of the drop. A fresh candidate
  // has neither, so comparing it against an upgraded equipped item is unfair. Items can now say
  // which affix is the temper (excluded from every comparison) and whether the values include
  // masterwork (12/12 = +60%, plus +25% on the marked orange affix).
  const MW_BASE = 0.60;
  const MW_ORANGE = 0.25;
  function itemMasterworkFactor(item, key, row) {
    if (!item) return 1;
    const orange = (row && row.orange) || item.orange === key;
    if (item.masterworked) return 1 + MW_BASE + (orange ? MW_ORANGE : 0);
    const rank = num(item.masterwork);
    return rank > 0 ? 1 + 0.05 * rank : 1; // legacy rank-only items
  }
  function comparisonItem(item, opts) {
    const it = normalizeItem(item);
    const stripMw = !(opts && opts.keepMasterwork);
    const stats = {};
    for (const row of it.statRows) {
      if (row.tempered) continue; // a fresh candidate has no temper
      const f = stripMw ? itemMasterworkFactor(it, row.key, row) : 1;
      const v = f > 1 ? num(row.value) / f : num(row.value);
      stats[row.key] = round(num(stats[row.key]) + v, 2);
    }
    // Stats that have no affix row (legacy data) are copied as-is.
    const rowKeys = new Set(it.statRows.map(r => r.key));
    for (const [k, v] of Object.entries(it.stats || {})) if (!rowKeys.has(k)) stats[k] = num(v);
    return { ...it, stats };
  }
  function comparisonState(state, opts) {
    const next = clone(state);
    for (const slot of DATA.slots) {
      const it = next.gear && next.gear[slot.id];
      if (it) next.gear[slot.id] = comparisonItem(it, opts);
    }
    return next;
  }
  // Scale a base item up to the masterwork investment of a target item.
  function scaleToInvestment(item, target) {
    const out = normalizeItem(item);
    const stats = {};
    for (const row of out.statRows) {
      if (row.tempered) continue;
      const f = itemMasterworkFactor(target, row.key, null);
      const v = f > 1 ? num(row.value) * f : num(row.value);
      stats[row.key] = round(num(stats[row.key]) + v, 2);
    }
    const rowKeys = new Set(out.statRows.map(r => r.key));
    for (const [k, v] of Object.entries(out.stats || {})) if (!rowKeys.has(k)) stats[k] = num(v);
    return { ...out, stats };
  }

  function compareCandidate(state, candidate, slotId) {
    const slot = slotId || candidate.compareSlot || candidate.slot || 'mainhand';
    const conflict = equipConflict(state, candidate, slot);
    const basis = (state.model && state.model.mwBasis) || 'equal';
    const withCand = stateWithCandidate(state, candidate, slot);
    let currentState, nextState;
    if (basis === 'equal') {
      // The equipped item stays at its real investment; the candidate is brought up to it.
      currentState = comparisonState(state, { keepMasterwork: true });
      nextState = comparisonState(withCand, { keepMasterwork: false });
      const eq = (state.gear || {})[slot];
      if (eq) nextState.gear[slot] = scaleToInvestment(nextState.gear[slot], eq);
    } else if (basis === 'base') {
      currentState = comparisonState(state, { keepMasterwork: false });
      nextState = comparisonState(withCand, { keepMasterwork: false });
    } else {
      currentState = comparisonState(state, { keepMasterwork: true });
      nextState = comparisonState(withCand, { keepMasterwork: true });
    }
    const current = computeDerived(currentState);
    const next = computeDerived(nextState);
    const dpsDelta = next.dps - current.dps;
    const dpsPct = current.dps > 0 ? (dpsDelta / current.dps) * 100 : 0;
    const ehpDelta = next.ehp - current.ehp;
    const ehpPct = current.ehp > 0 ? (ehpDelta / current.ehp) * 100 : 0;
    const lifePct = current.defense.life > 0 ? ((next.defense.life - current.defense.life) / current.defense.life) * 100 : 0;
    const armorPct = current.defense.armor > 0 ? ((next.defense.armor - current.defense.armor) / current.defense.armor) * 100 : 0;

    let verdict = 'Sidegrade', tone = 'neutral';
    if (conflict) { verdict = 'Cannot equip'; tone = 'bad'; }
    else if (dpsPct > 0.5 && ehpPct >= -0.5) { verdict = 'Damage upgrade'; tone = 'great'; }
    else if (dpsPct > 0.5 && ehpPct < -0.5) { verdict = 'Damage gain, defense loss'; tone = 'warn'; }
    else if (ehpPct > 0.5 && dpsPct < -0.5) { verdict = 'Survivability upgrade'; tone = 'good'; }
    else if (dpsPct > 0.25 || ehpPct > 0.5) { verdict = 'Small upgrade'; tone = 'good'; }
    else if (dpsPct < -0.5 && ehpPct < -0.5) { verdict = 'Downgrade'; tone = 'bad'; }
    else if (dpsPct < -0.5 || ehpPct < -0.5) { verdict = dpsPct < -0.5 ? 'Damage loss' : 'Defense loss'; tone = 'warn'; }

    const eqItem = (state.gear || {})[slot] || null;
    const mwFactor = basis === 'equal' ? itemMasterworkFactor(eqItem, '') : 1;
    return {
      slot, slotName: (getSlot(slot) || { name: slot }).name, equipped: eqItem,
      candidate: normalizeItem(candidate), conflict, invalid: !!conflict, verdict, tone,
      dps: next.dps, dpsDelta, dpsPct, ehp: next.ehp, ehpDelta, ehpPct, lifePct, armorPct,
      mwBasis: basis, mwFactor,
      display: {
        equipped: (currentState.gear || {})[slot] || null,
        candidate: (nextState.gear || {})[slot] || null,
      },
      current: { dps: current.dps, ehp: current.ehp, life: current.defense.life, armor: current.defense.armor },
      next: { dps: next.dps, ehp: next.ehp, life: next.defense.life, armor: next.defense.armor, nextState, derived: next },
      score: dpsPct + ehpPct * 0.25,
    };
  }

  function equipCandidate(state, candidateId, slotId) {
    const idx = (state.candidates || []).findIndex(c => c.id === candidateId);
    if (idx < 0) return { state, message: 'Candidate not found.' };
    const cand = state.candidates[idx];
    const slot = slotId || cand.compareSlot || cand.slot || 'mainhand';
    const conflict = equipConflict(state, cand, slot);
    if (conflict) return { state, message: conflict };
    const next = clone(state);
    next.gear = next.gear || {};
    next.candidates = next.candidates || [];
    const item = normalizeItem(cand);
    delete item.compareSlot;
    item.slot = slot;
    item.source = 'equipped';
    const old = next.gear[slot];
    next.gear[slot] = item;
    // Move the replaced item into the bag so it can be compared or swapped back.
    next.candidates.splice(idx, 1);
    if (old) {
      const oldCopy = normalizeItem(old);
      oldCopy.slot = slot;
      oldCopy.compareSlot = slot;
      oldCopy.naturalSlot = oldCopy.naturalSlot || slot;
      oldCopy.id = newId('cand');
      oldCopy.source = 'replaced';
      next.candidates.unshift(oldCopy);
    }
    if (item.twoHanded && slot === 'mainhand' && next.gear.offhand) {
      const off = normalizeItem(next.gear.offhand);
      off.slot = 'offhand'; off.compareSlot = 'offhand'; off.naturalSlot = off.naturalSlot || 'offhand'; off.id = newId('cand');
      next.candidates.unshift(off);
      delete next.gear.offhand;
    }
    return { state: next, message: 'Equipped ' + item.name + ' in ' + (getSlot(slot) || { name: slot }).name + '.' };
  }

  // Rank the bag by damage and by survivability.
  function rankCandidates(state) {
    const rows = (state.candidates || []).map(c => {
      const slot = c.compareSlot || c.slot || 'mainhand';
      return { candidate: c, result: compareCandidate(state, c, slot) };
    });
    return {
      all: rows.slice().sort((a, b) => (b.result.dpsPct) - (a.result.dpsPct)),
      damage: rows.filter(r => !r.result.invalid).slice().sort((a, b) => b.result.dpsPct - a.result.dpsPct),
      survival: rows.filter(r => !r.result.invalid).slice().sort((a, b) => b.result.ehpPct - a.result.ehpPct),
    };
  }

  // How much each equipped slot currently contributes (remove it and see what is lost).
  function slotContributions(state) {
    const cur = computeDerived(state);
    const rows = [];
    for (const slot of DATA.slots) {
      const item = (state.gear || {})[slot.id];
      if (!item) continue;
      const without = clone(state);
      delete without.gear[slot.id];
      if (slot.id === 'mainhand' && item.twoHanded) delete without.gear.offhand;
      const d = computeDerived(without);
      const dpsLossPct = cur.dps > 0 ? ((cur.dps - d.dps) / cur.dps) * 100 : 0;
      const ehpLossPct = cur.ehp > 0 ? ((cur.ehp - d.ehp) / cur.ehp) * 100 : 0;
      rows.push({ slot: slot.id, slotName: slot.name, item, dpsLossPct, ehpLossPct, dpsLoss: cur.dps - d.dps, ehpLoss: cur.ehp - d.ehp });
    }
    const bestDamage = rows.slice().sort((a, b) => b.dpsLossPct - a.dpsLossPct)[0] || null;
    const bestDefense = rows.slice().sort((a, b) => b.ehpLossPct - a.ehpLossPct)[0] || null;
    return { rows: rows.sort((a, b) => b.dpsLossPct - a.dpsLossPct), bestDamage, bestDefense };
  }

  /* ---------- Formatting ---------- */
  function fmt(n, d = 0) {
    const v = num(n);
    if (Math.abs(v) >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (Math.abs(v) >= 1e5) return (v / 1e3).toFixed(1) + 'K';
    return v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  }
  function fmtInt(n) { return Math.round(num(n)).toLocaleString('en-US'); }
  function fmtPct(n, d = 1, signed = false) {
    const v = num(n);
    return (signed && v > 0 ? '+' : '') + v.toFixed(d) + '%';
  }
  function fmtDeltaPct(n, d = 1) {
    const v = num(n);
    return (v > 0 ? '+' : '') + v.toFixed(d) + '%';
  }
  function statDisplayValue(key, value, cls) {
    const meta = statMeta(key, cls);
    if (key === 'life' || RES_KEYS.includes(key) || key === 'armor' || key === 'mainStat') return fmtInt(value);
    if (meta.suffix === '%') return round(value, 1).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
    return fmt(value, 0);
  }

  function seedTalisman() {
    return { seal: 'mythic', diamondMind: false, charms: {}, jewelry: {}, uptime: {} };
  }

  return {
    DATA,
    ARMOR_M, ARMOR_K, RES_M, RES_K, RES_KEYS, RES_TYPES, DMG_KEYS, ZERO_STATS, STAT_META,
    OFFENSE_SHEET_STATS, DEFENSE_SHEET_STATS, SHEET_STATS,
    num, round, clamp, zeroStats, clone, getClass, getSlot, getDamageType, getSeal, statMeta,
    baseSheetDefaults, statDisplayValue, fmt, fmtInt, fmtPct, fmtDeltaPct,
    gearContrib, gearMultipliers, talismanResult, aggregate, computeDerived, offenseFrom, defenseFrom,
    applySheetImport, setCharacterTotal, nonBaseline, equipConflict, compareCandidate,
    equipCandidate, rankCandidates, slotContributions, blankItem, normalizeItem, newId, seedTalisman,
    statRowsFor, statsFromRows, recalcItemStats,
  };
});
