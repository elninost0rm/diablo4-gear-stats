/* Diablo IV Gear & Stats — deterministic text parsers for gear tooltips and stat sheets.
   OCR is imperfect, so the UI always shows the raw text for review before parsing. */
(function (root, factory) {
  const DATA = root.D4_DATA || (typeof require !== 'undefined' ? (() => { global.window = global; require('./data.js'); return global.D4_DATA; })() : null);
  const api = factory(DATA);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.D4Parser = api;
})(typeof window !== 'undefined' ? window : globalThis, function (DATA) {
  'use strict';

  const RES_STATS = {
    physical: 'resPhysical', fire: 'resFire', cold: 'resCold',
    lightning: 'resLightning', poison: 'resPoison', shadow: 'resShadow',
  };
  const DMG_STATS = {
    physical: 'dmgPhysical', fire: 'dmgFire', cold: 'dmgCold', lightning: 'dmgLightning',
    poison: 'dmgPoison', shadow: 'dmgShadow', holy: 'dmgHoly',
  };
  const ATTR_STATS = { strength: 'str', dexterity: 'dex', intelligence: 'int', willpower: 'will' };
  const SLOT_KEYWORDS = [
    ['ranged', ['bow', 'crossbow', 'longbow']],
    ['offhand', ['shield', 'focus', 'catalyst', 'totem', 'off-hand', 'offhand', 'orb', 'tome']],
    ['mainhand', ['sword', 'axe', 'mace', 'polearm', 'scythe', 'dagger', 'staff', 'wand', 'flail', 'glaive', 'glaives', 'quarterstaff', 'two-hand', 'two hand']],
    ['helm', ['helm', 'helmet', 'hood', 'mask', 'crown']],
    ['chest', ['chest armor', 'chest', 'cuirass', 'tunic', 'mail', 'plate']],
    ['gloves', ['gloves', 'gauntlets', 'handwraps', 'mitts']],
    ['pants', ['pants', 'leggings', 'breeches']],
    ['boots', ['boots', 'treads', 'sabatons', 'striders']],
    ['amulet', ['amulet']],
    ['ring', ['ring']],
  ];
  const RANGED_WORDS = ['bow', 'crossbow', 'longbow'];
  const TWO_HAND_WORDS = ['two-hand', 'two hand', 'two-handed', 'polearm', 'scythe', 'staff', 'quarterstaff', 'glaive', 'glaives'];

  function num(v) {
    if (v == null) return 0;
    const n = parseFloat(String(v).replace(/,/g, ''));
    return isFinite(n) ? n : 0;
  }
  function round(n, d = 2) { const p = Math.pow(10, d); return Math.round((num(n) + Number.EPSILON) * p) / p; }
  function countChar(s, ch) { return (s.match(new RegExp('\\' + ch, 'g')) || []).length; }

  function normalizeText(text) {
    return String(text == null ? '' : text)
      .replace(/\r/g, '')
      .replace(/[\u2013\u2014\u2212]/g, '-')
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u00A0/g, ' ');
  }

  function basicLines(text) {
    return normalizeText(text).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  function stripLeadingDecor(line) {
    // Strip bullets, gem-like icons and any OCR glyph before the first letter/digit.
    // Keep a leading + or x: they carry meaning for affixes and multipliers.
    let t = String(line).replace(/^[^A-Za-z0-9+]+/, '').trim();
    // A bullet or socket gem often becomes a short token before the affix value
    // ("e +139 Strength", "o 8.5% Critical Strike Chance"). Drop it, but never drop
    // an explicit x/X multiplier marker ("x 20% damage").
    t = t.replace(/^(?![xX]\b)[a-z]{1,3}\s+(?=[+\-]?\d)/, '').trim();
    return t;
  }
  function stripOcrJunk(line) {
    return String(line).replace(/[|_~`^{}\\]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* =====================================================================
     GEAR TOOLTIP PARSER
     ===================================================================== */

  function joinWrappedLines(lines) {
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      // Join when a bracketed value range is split across lines — but only when the
      // following line actually looks like the tail of a number range, never prose.
      while (i + 1 < lines.length) {
        const next = lines[i + 1];
        const opens = (line.match(/[\[(]/g) || []).length;
        const closes = (line.match(/[\])]/g) || []).length;
        const nextLooksLikeRangeTail = next.length <= 26 && /^[\d.,|+\-\s\])%]+$/.test(next) && /\d/.test(next) && /[\])%]/.test(next);
        if (opens > closes && nextLooksLikeRangeTail) {
          line += ' ' + next;
          i++;
          continue;
        }
        break;
      }
      out.push(line.replace(/\s+/g, ' ').trim());
    }
    return out;
  }

  function gearLines(text) {
    const raw = normalizeText(text)
      .replace(/[\u2022\u25CF\u25E6\u2219]/g, '\n') // OCR bullets usually mark a new affix line
      .split('\n')
      .map(l => l.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    // OCR often leaves a stray single glyph (e.g. "I", "|", "a") above the tooltip title.
    while (raw.length > 1 && /^[A-Za-z|_~`\\/\-]{1,2}$/.test(raw[0])) raw.shift();
    return joinWrappedLines(raw);
  }

  function detectRarity(line) {
    if (/mythic\s*unique|mythic\b/i.test(line)) return 'Mythic Unique';
    if (/\bunique\b/i.test(line)) return 'Unique';
    if (/\blegendary\b/i.test(line)) return 'Legendary';
    if (/\brare\b/i.test(line)) return 'Rare';
    if (/\bmagic\b/i.test(line)) return 'Magic';
    if (/\bcommon\b/i.test(line)) return 'Common';
    return '';
  }

  function detectSlotKeyword(line) {
    const l = line.toLowerCase();
    for (const [slot, words] of SLOT_KEYWORDS) {
      for (const w of words) {
        if (new RegExp('(^|[^a-z])' + w.replace(/[-\s]/g, '[-\\s]?') + '([^a-z]|$)', 'i').test(l)) return slot;
      }
    }
    return '';
  }

  // Words that can appear on a rarity / item-type header line (e.g. "Ancestral Legendary Gloves",
  // "Two-Hand Sword", "Horadric Ring"). A line containing a slot word is only metadata when every
  // other word is also a type word — otherwise it is an item name like "Earthshatter Treads" or
  // "Runic Gloves of Ferocity".
  const SLOT_META_WORDS = new Set(('ancestral horadric sacred ancient primal legendary unique mythic rare magic common ' +
    'two hand twohanded one onehanded off ranged main offhand ' +
    'helm hood mask crown helmet chest armor armour cuirass tunic mail plate ' +
    'gloves gauntlets handwraps mitts pants leggings greaves breeches boots treads sabatons striders ' +
    'amulet ring sword axe mace polearm polearms scythe dagger staff wand glaive glaives quarterstaff flail ' +
    'shield focus catalyst totem orb tome bow crossbow longbow').split(/\s+/));
  function isSlotMetaLine(l) {
    if (!detectSlotKeyword(l)) return false;
    const tokens = l.replace(/['’]/g, '').replace(/[^a-z0-9\s-]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean);
    if (!tokens.length || tokens.length > 7) return false;
    return tokens.every(t => SLOT_META_WORDS.has(t));
  }

  function isMetaLine(line) {
    const l = line.toLowerCase().trim();
    if (!l) return true;
    if (detectRarity(l)) return true;
    if (/\b(ancestral|horadric|sacred|ancient|primal)\b/.test(l) && l.length < 48) return true;
    if (isSlotMetaLine(l)) return true;
    const metaPatterns = [
      /item\s*power/, /requires?\s*level/, /account\s*bound/, /soulbound/, /durability/, /sell\s*(price|value)/,
      /cannot\s*be\s*(modified|salvaged|traded)/, /damage\s*per\s*second/, /\bdps\b/, /attacks?\s*per\s*second/,
      /damage\s*per\s*hit/, /^\d[\d,]*\s*-\s*\d[\d,]*\s*damage/, /^[\d,]+\s*armor\b/, /^armor[:\s]+\d/,
      /^\d+\s*\/\s*\d+\s*(masterwork|quality)/, /^masterwork\b/, /^quality\b/, /^tempered\b/, /^socket(s|ed)?\b/,
      /^empty\s*socket/, /^weapon\s*(speed|damage)\b/, /^block\s*chance/, /^requires\b/, /^level\s*\d+/,
      /^\d+\s*item\s*power/i, /^right[- ]click/, /^bind\s+on/, /^boe\b/, /^bop\b/, /^ethereal\b/,
    ];
    return metaPatterns.some(re => re.test(l));
  }

  function isAspectTitle(line) {
    const t = stripLeadingDecor(line);
    if (isMetaLine(t)) return false;
    if (!/:\s*$/.test(t)) return false;
    if (/^(requires?|socketed|tempered|masterwork|quality|note|tip)\b/i.test(t)) return false;
    return t.replace(/:\s*$/, '').trim().length >= 3;
  }

  function looksLikeAffix(line) {
    const t = stripLeadingDecor(line);
    if (!t || isMetaLine(t)) return false;
    if (/^[+xX]\s*[\d\[(]/i.test(t)) return true;
    // OCR sometimes drops the leading "+" or "x". Accept a leading number with a known stat core.
    if (/^[\d.,]+\s*%?/.test(t)) {
      // Affixes normally start with "+", but OCR drops it often enough that a bare
      // "13.1% Cooldown Reduction" must still count as an affix.
      const core = affixCore(t);
      const res = matchStatCore(core, false, /\b[+x]\b/.test(t) || /%\s*\[x\]/i.test(t));
      if (res.rule || res.key || res.mult) return true;
    }
    return false;
  }

  // Extract bracket ranges and the leading value; returns cleaned line + value info.
  function extractAffixValue(rawLine) {
    let line = stripLeadingDecor(rawLine);
    line = line.replace(/^tempered\s*[:\-]?\s*/i, '').replace(/^greater\s+affix\s*[:\-]?\s*/i, '');
    let working = line;
    const ranges = [];
    working = working.replace(/[\[(]\s*([+-]?\d[\d.,]*)\s*-\s*([+-]?\d[\d.,]*)\s*[\])\s]*%?/g, (m, a, b) => {
      ranges.push([num(a), num(b)]);
      return ' ';
    });
    // Handle OCR variants like "[150 - 180]" that lost the closing bracket.
    working = working.replace(/[\[(]\s*([+-]?\d[\d.,]*)\s*-\s*([+-]?\d[\d.,]*)\s*%?/g, (m, a, b) => {
      ranges.push([num(a), num(b)]);
      return ' ';
    });
    // Is the remaining number a percentage?
    const hasPct = /\d\s*%/.test(working) || /\d\s*%\s*$/.test(line);
    const nm = working.match(/[+-]?\d[\d,]*(?:\.\d+)?/);
    let value = null;
    let fromRange = false;
    if (nm) value = num(nm[0]);
    else if (ranges.length) {
      value = (ranges[0][0] + ranges[0][1]) / 2;
      fromRange = true;
    }
    return { working, value, hasPct, fromRange, line };
  }

  // Core = lowercased words only, with numbers/percent/punctuation removed.
  function affixCore(workingLine) {
    let c = stripLeadingDecor(workingLine);
    c = c.replace(/^[xX]\s*/, '');
    c = c.replace(/\[[^\]]*\]/g, ' ');
    c = c.replace(/[+-]?\d[\d,]*(?:\.\d+)?\s*%?/g, ' ');
    c = c.replace(/%/g, ' ');
    c = c.replace(/\[x\]|\[x\]|\(x\)/gi, ' ');
    c = c.replace(/[^a-zA-Z' ]/g, ' ');
    c = c.replace(/\s+/g, ' ').trim().toLowerCase();
    c = c.replace(/^to\s+/, '');
    return c;
  }

  function matchStatCore(core, isMult, wantsMult) {
    if (!core) return { rule: null };
    const statRules = [
      [/^(all stats|to all stats)$/, 'allStats'],
      [/^strength$/, 'str'], [/^dexterity$/, 'dex'], [/^intelligence$/, 'int'], [/^willpower$/, 'will'],
      [/^(all resistances?|resistance to all( elements)?)$/, 'resAll'],
      [/^(physical|fire|cold|lightning|poison|shadow) resistance$/, null, 'res'],
      [/^armor$/, 'armor'],
      [/^critical strike chance$/, 'critChance'],
      [/^critical strike damage$/, 'critDamage'],
      [/^vulnerable damage$/, 'vulnerableDamage'],
      [/^overpower chance$/, 'overpowerChance'],
      [/^overpower damage$/, 'overpowerDamage'],
      [/^attack speed$/, 'attackSpeed'],
      [/^cooldown reduction$/, 'cdr'],
      [/^resource cost reduction$/, 'resourceCostReduction'],
      [/^lucky hit chance$/, 'luckyHit'],
      [/^damage reduction$/, 'dr'],
      [/^(dodge chance|dodge)$/, 'dodge'],
      [/^(all damage|damage)$/, 'allDamage'],
      [/^(physical|fire|cold|lightning|poison|shadow|holy) damage$/, null, 'dmg'],
    ];
    for (const [re, key, kind] of statRules) {
      const m = core.match(re);
      if (!m) continue;
      if (kind === 'res') {
        if (isMult) return { rule: null, unmodeled: core };
        return { key: RES_STATS[m[1]], label: m[1].replace(/^\w/, ch => ch.toUpperCase()) + ' Resistance' };
      }
      if (kind === 'dmg') {
        if (isMult) return { mult: true, bucket: 'global', label: m[1].replace(/^\w/, ch => ch.toUpperCase()) + ' Damage Multiplier' };
        return { key: DMG_STATS[m[1]], label: m[1].replace(/^\w/, ch => ch.toUpperCase()) + ' Damage' };
      }
      if (key === 'critDamage' && (isMult || wantsMult)) return { mult: true, bucket: 'crit', label: 'Critical Strike Damage Multiplier' };
      if (key === 'vulnerableDamage' && (isMult || wantsMult)) return { mult: true, bucket: 'vuln', label: 'Vulnerable Damage Multiplier' };
      return { key, label: key };
    }
    if (isMult || wantsMult) {
      if (/critical strike damage/.test(core)) return { mult: true, bucket: 'crit', label: 'Critical Strike Damage Multiplier' };
      if (/vulnerable damage/.test(core)) return { mult: true, bucket: 'vuln', label: 'Vulnerable Damage Multiplier' };
      if (/elite/.test(core)) return { mult: true, bucket: 'elite', label: 'Elite Damage Multiplier' };
      return { mult: true, bucket: 'global', label: core.replace(/\bmultiplier\b/, '').trim().replace(/^\w/, ch => ch.toUpperCase()) + ' Multiplier' };
    }
    return { rule: null, unmodeled: core };
  }

  // Because matchStatCore needs the % flag, wrap it to keep its signature tidy.
  function classifyAffix(line) {
    const ex = extractAffixValue(line);
    if (ex.value == null) return { ok: false, raw: line, reason: 'No numeric value found' };
    const t = stripLeadingDecor(line);
    const core = affixCore(ex.working);
    const prefixMult = /^[xX]\s*[\d.,%]*/.test(t) && !/^[xX]\s*[a-zA-Z]/.test(t);
    const bracketMult = /\[x\]/i.test(line) && !/\[x\]\s*$/i.test(line);
    const wordMult = /multiplier\b/i.test(core);
    const wantsMult = prefixMult || bracketMult || wordMult;
    const isMult = wantsMult;
    // Handle life's percent rule before calling the generic matcher.
    let res;
    if (/^(maximum life|max life|life)$/.test(core)) {
      const stat = (ex.hasPct || isMult) ? 'lifePct' : 'life';
      const val = num(ex.value);
      return { ok: true, raw: line, type: 'stat', key: stat, value: val, label: stat === 'lifePct' ? 'Maximum Life %' : 'Maximum Life', core, fromRange: ex.fromRange };
    }
    res = matchStatCore(core, isMult, wantsMult);
    if (res.mult) {
      return { ok: true, raw: line, type: 'mult', key: 'mult', bucket: res.bucket, value: num(ex.value), label: res.label, core, fromRange: ex.fromRange };
    }
    if (res.key) {
      const key = res.key;
      let label = res.label || key;
      if (key === 'resAll') label = 'All Resistances';
      if (key === 'armor') label = 'Armor';
      if (key === 'mainStat') label = 'Main Stat';
      if (['str', 'dex', 'int', 'will'].includes(key)) label = { str: 'Strength', dex: 'Dexterity', int: 'Intelligence', will: 'Willpower' }[key];
      if (key === 'allStats') label = 'All Stats';
      if (!res.label) {
        const meta = { critChance: 'Critical Strike Chance', critDamage: 'Critical Strike Damage', vulnerableDamage: 'Vulnerable Damage', overpowerChance: 'Overpower Chance', overpowerDamage: 'Overpower Damage', attackSpeed: 'Attack Speed', cdr: 'Cooldown Reduction', resourceCostReduction: 'Resource Cost Reduction', luckyHit: 'Lucky Hit Chance', dr: 'Damage Reduction', dodge: 'Dodge Chance', allDamage: 'All Damage' };
        label = meta[key] || key;
      }
      return { ok: true, raw: line, type: 'stat', key, value: num(ex.value), label, core, fromRange: ex.fromRange };
    }
    // Known but not modeled affixes should be kept as text, not silently dropped.
    return { ok: false, raw: line, core, value: num(ex.value), reason: 'Stat not modeled', unmodeled: true };
  }

  function cleanGearName(line) {
    return stripOcrJunk(stripLeadingDecor(line)).replace(/[:;]+$/, '').trim();
  }

  /* Item titles use a decorative small-caps font that OCR mangles: "TUSKHELM OF JORITZ THE
     MIGHTY" comes back as "ff) TUSKHELM @F y*" / "| J@RITZ THE is ~®" / "MIGHTY". The title
     can wrap over several lines, so the whole leading block is cleaned together. */
  const TITLE_CONNECTORS = new Set(['of', 'the', 'and', 'de', 'von', 'van', 'der', 'to', 'in']);
  function cleanItemTitle(parts) {
    const joined = (parts || []).join(' ')
      .replace(/[®™]/g, '')
      .replace(/[@©]/g, 'O')          // decorative O reads as @ / ©
      .replace(/(^|\s)\|(?=[A-Za-z])/g, '$1J'); // decorative J reads as a bar
    const kept = [];
    for (const rawTok of joined.split(/\s+/)) {
      const tok = rawTok.replace(/[^A-Za-z'\-]/g, '').replace(/^[-']+|[-']+$/g, '');
      if (!tok) continue;
      const lower = tok.toLowerCase();
      if (TITLE_CONNECTORS.has(lower) && tok.length <= 4) { kept.push(lower); continue; }
      if (/^[A-Z]{2,}$/.test(tok)) { kept.push(tok.charAt(0) + tok.slice(1).toLowerCase()); continue; }
      if (/^[A-Z]/.test(tok) && tok.length >= 3) { kept.push(tok); continue; }
      if (/^[a-z]{3,}$/.test(tok)) { kept.push(tok.charAt(0).toUpperCase() + tok.slice(1)); continue; }
      // Anything else is an OCR crumb ("ff", "y", "is", "A").
    }
    // Collapse duplicated tokens ("J Joritz" from a bar + a J).
    const out = [];
    for (const tok of kept) if (!out.length || out[out.length - 1].toLowerCase() !== tok.toLowerCase()) out.push(tok);
    if (out.length) out[0] = out[0].charAt(0).toUpperCase() + out[0].slice(1);
    return out.join(' ').trim();
  }

  // Leading lines that belong to the item title (before rarity/type/item power/affixes).
  function isTitleLine(line) {
    const t = stripLeadingDecor(line);
    if (!t) return false;
    if (isMetaLine(t) || detectRarity(t) || /item\s*power/i.test(t)) return false;
    if (/^[\d,]+/.test(t)) return false;
    if (looksLikeAffix(line)) return false;
    if (detectSlotKeyword(t) && isSlotMetaLine(t)) return false;
    return true;
  }

  function parseGear(rawText, opts) {
    opts = opts || {};
    const warnings = [];
    const lines = gearLines(rawText);
    const parsed = { stats: {}, multipliers: [], affixes: [], unmodeled: [], headers: [], affixLog: [] };
    const item = {
      id: opts.id || ('item_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      name: '', rarity: '', slot: '', naturalSlot: '', compareSlot: '',
      itemPower: 0, armor: 0, masterwork: 0, stats: {}, multipliers: [],
      aspectName: '', aspectText: '', sockets: 0, notes: '', twoHanded: false,
      source: 'import', otherStats: [], parseWarnings: warnings,
    };
    if (!lines.length) {
      warnings.push('No text to parse.');
      item.name = 'Imported Item';
      item.slot = opts.defaultSlot || 'helm';
      item.naturalSlot = item.slot; item.compareSlot = item.slot;
      return { item, parsed, warnings, lines, confidence: 0 };
    }

    // Header pass
    let seenMeta = false;
    let nameSet = false;
    let aspectStart = -1;
    let aspectTitle = '';
    const consumed = new Set();
    const nameCandidates = [];

    // The title is the leading run of lines before the rarity / type header. OCR usually wraps
    // the decorative title over two or three lines and mixes in icon glyphs.
    let titleEnd = 0;
    for (let i = 0; i < Math.min(lines.length, 5); i++) {
      if (!isTitleLine(lines[i])) break;
      titleEnd = i + 1;
    }
    const titleText = titleEnd ? cleanItemTitle(lines.slice(0, titleEnd)) : '';
    for (let i = 0; i < titleEnd; i++) consumed.add(i);

    for (let i = 0; i < lines.length; i++) {
      if (i < titleEnd) continue;
      const line = lines[i];
      const clean = stripLeadingDecor(line);
      const low = clean.toLowerCase();

      // Item power
      let m = low.match(/(\d[\d,]*)\s*item\s*power/) || low.match(/item\s*power[:\s]*(\d[\d,]*)/);
      if (m) { item.itemPower = Math.round(num(m[1])); consumed.add(i); parsed.headers.push(line); seenMeta = true; continue; }

      // Weapon DPS in header
      m = low.match(/(\d[\d,]*(?:\.\d+)?)\s*(?:dps|damage\s*per\s*second)\b/);
      if (m && isMetaLine(clean)) { item.stats.weaponDps = num(m[1]); item._weaponDpsDetected = true; consumed.add(i); parsed.headers.push(line); seenMeta = true; continue; }

      // Base armor (standalone "801 Armor" / "Armor: 801")
      m = low.match(/^([\d,]+)\s*armor\b/) || low.match(/^armor[:\s]+([\d,]+)/);
      if (m && !/^\+/.test(clean)) { item.armor = num(m[1]); consumed.add(i); parsed.headers.push(line); seenMeta = true; continue; }

      // Rarity + slot hints anywhere before the aspect
      if (aspectStart < 0) {
        const r = detectRarity(clean);
        if (r) { if (!item.rarity || r === 'Mythic Unique' || (r === 'Unique' && item.rarity === 'Legendary')) item.rarity = r; seenMeta = true; }
        const sk = detectSlotKeyword(clean);
        if (sk && isMetaLine(clean)) { if (!item.slot) item.slot = sk; seenMeta = true; }
      }

      // Attack speed / masterwork / sockets metadata
      m = low.match(/(\d+)\s*\/\s*\d+\s*(?:masterwork|quality)/) || low.match(/masterwork[:\s]+(\d+)/);
      if (m) { item.masterwork = num(m[1]); consumed.add(i); parsed.headers.push(line); continue; }
      if (/^socket(s|ed)?\b/.test(low)) {
        m = low.match(/(\d+)/);
        if (m) item.sockets = Math.max(item.sockets, num(m[1]));
        else if (/^empty\s*socket|^socket\b/.test(low) && !/^socketed\s*:/.test(low)) item.sockets++;
        consumed.add(i); parsed.headers.push(line); continue;
      }
      if (/^empty\s*socket/.test(low)) { item.sockets++; consumed.add(i); parsed.headers.push(line); continue; }

      // Aspect title — ends with a colon
      if (isAspectTitle(clean) && aspectStart < 0) {
        aspectStart = i;
        aspectTitle = clean.replace(/:\s*$/, '').trim();
        consumed.add(i);
        continue;
      }

      if (aspectStart >= 0) continue;

      // System / metadata lines
      if (isMetaLine(clean) && !looksLikeAffix(line)) {
        // The title often contains a slot word ("Runic Gloves …"), so it can land here.
        if (i === 0 && !nameCandidates.length) nameCandidates.push(cleanGearName(clean));
        // "Bows" etc. already used for slot; skip line.
        consumed.add(i);
        if (!/\b(ancestral|horadric|sacred|ancient)\b/.test(low) || detectSlotKeyword(low)) parsed.headers.push(line);
        seenMeta = true;
        continue;
      }

      // Affix-like lines (primary stat, temper, etc.)
      if (looksLikeAffix(line)) {
        const c = classifyAffix(line);
        const rec = { raw: line, c };
        parsed.affixLog.push(rec);
        if (c.ok) {
          parsed.affixes.push(c);
          if (c.type === 'stat') {
            parsed.stats[c.key] = num(parsed.stats[c.key]) + num(c.value);
            if (c.fromRange) warnings.push('Used the midpoint of the roll range for "' + c.label + '".');
          } else if (c.type === 'mult') {
            rec.mult = { name: c.label, bucket: c.bucket, value: c.value };
            parsed.multipliers.push(rec.mult);
            if (c.fromRange) warnings.push('Used the midpoint of the roll range for "' + c.label + '".');
          }
        } else {
          rec.unmodeled = { raw: line, core: c.core || '', value: c.value == null ? null : c.value, reason: c.reason };
          parsed.unmodeled.push(rec.unmodeled);
        }
        consumed.add(i);
        continue;
      }

      // Single-glyph OCR noise between the header and the affixes (common in item tooltips).
      if (clean.replace(/[^A-Za-z]/g, '').length < 3 && !/[:+]/.test(clean)) {
        consumed.add(i);
        continue;
      }

      // First non-header, non-affix line after metadata normally starts the aspect / unique power text.
      // Before any affix has been seen, a short line that is not a title or tooltip-bracketed
      // effect is almost always a wrapped OCR item-name line or stray noise — keep it as a name candidate.
      if (seenMeta || i > 0) {
        const words = clean.split(/\s+/).filter(Boolean).length;
        const clearlyAspect = /:\s*$/.test(clean) || /\[x\]|\[\+\]|%\s*\[x\]/i.test(clean) || words >= 7;
        if (!parsed.affixes.length && !clearlyAspect) {
          if (i <= 3 && nameCandidates.length < 2) nameCandidates.push(cleanGearName(clean));
          consumed.add(i);
          continue;
        }
        aspectStart = i;
        // Unique powers have no "Name:" title line — keep their first line in the body text.
        aspectTitle = /:\s*$/.test(clean) ? clean.replace(/:\s*$/, '').trim() : '';
        continue;
      }

      // Otherwise this is the item name (only when the title block was not detected).
      if (!nameSet && !titleText) {
        item.name = cleanGearName(clean);
        nameSet = true;
        nameCandidates.push(item.name);
        consumed.add(i);
        continue;
      }
    }

    // Aspect / unique power text: everything from aspectStart on, except system footers.
    // Flavour (lore) lines after the mechanical text are kept separately instead of being
    // glued onto the power description.
    const aspectBits = [];
    const flavorBits = [];
    const gemLines = [];
    let flavorMode = false;
    let sentenceEnded = false;
    const MECH_WORDS = /\b(damage|chance|second|seconds|cooldown|resource|attack|critical|vulnerable|overpower|skill|enem|hit|stack|barrier|heal|life|fury|mana|spirit|energy|resolve|armor|resist|weapon|cast|movement|speed)\b/i;
    for (let i = aspectStart; i >= 0 && i < lines.length; i++) {
      if (consumed.has(i)) continue;
      const clean = stripLeadingDecor(lines[i]);
      if (/^requires?\s+level\b/i.test(clean)) continue;
      if (/^account\s+bound/i.test(clean) || /^soulbound/i.test(clean)) continue;
      if (/^sell\s*(price|value)/i.test(clean)) continue;
      if (/^cannot\s+be\s+(modified|salvaged|traded)/i.test(clean)) continue;
      if (/^socketed\s*:/i.test(clean) || /^empty\s+socket/i.test(clean)) continue;
      const tidy = lines[i].trim().replace(/^[|»>\s]+/, '').trim();
      if (!tidy) continue;
      // Socketed gems sit at the very bottom of a tooltip, after the aspect / unique power
      // ("+90 Strength"). They belong to the sockets, not to the item's affixes, so they are
      // recorded for reference and never added to the stat totals.
      if (tidy.length <= 48 && !/[.!?]/.test(tidy) && looksLikeAffix(lines[i])) {
        const c = classifyAffix(lines[i]);
        if (c.ok) {
          gemLines.push(stripLeadingDecor(lines[i]).replace(/\s+/g, ' ').trim());
          consumed.add(i);
          continue;
        }
      }
      const bodyLine = tidy.replace(/^[^A-Za-z0-9]+/, '').trim();
      if (!bodyLine) continue;
      if (!flavorMode && sentenceEnded && /^[A-Z]/.test(bodyLine) && !/[%\d\[]/.test(bodyLine) && !MECH_WORDS.test(bodyLine)) flavorMode = true;
      if (flavorMode) { flavorBits.push(bodyLine); continue; }
      aspectBits.push(bodyLine.replace(/:\s*$/, '') === aspectTitle ? '' : bodyLine);
      if (/[.!?]$/.test(bodyLine)) sentenceEnded = true;
    }
    item.aspectName = aspectTitle || '';
    item.aspectText = aspectBits.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

    // The 5th affix on a tooltip is normally the tempered affix. Keep its value in the item's
    // stats (the build really has it) but remember which affix it is, so comparisons can leave
    // it out: a fresh candidate has not been tempered yet. The Gear tab exposes this as a
    // per-stat "Tempered" checkbox, so a wrong guess is one click to fix.
    item.tempered = null;
    item.masterworked = false;
    item.orange = null;
    let temperedIndex = -1;
    if (parsed.affixLog.length >= 5) {
      const rec = parsed.affixLog[4];
      const c = rec.c;
      if (c && c.ok && c.type === 'stat') {
        temperedIndex = 4;
        warnings.push('The 5th affix is marked as the tempered bonus (' + c.label + '). It is excluded from upgrade comparisons; change it in the Gear tab if that is wrong.');
      } else if (rec.unmodeled) {
        rec.unmodeled.tempered = true;
        warnings.push('The 5th affix looks like the tempered bonus but is not modeled, so it was left in "tracked only".');
      }
    }

    // Item name: cleaned title block first, then any captured candidate as a fallback.
    if (!titleText) {
      if (!item.name) {
        if (!nameCandidates.length) {
          const first = lines.find(l => !/^(requires?|item power|socket|empty socket|ancestral|horadric|legendary|unique|rare|magic)\b/i.test(stripLeadingDecor(l))) || lines[0];
          if (first) nameCandidates.push(cleanGearName(first));
        }
        item.name = (nameCandidates.length ? nameCandidates.join(' ') : 'Imported Item');
      } else if (nameCandidates.length > 1 && nameCandidates[0] === item.name) {
        // e.g. OCR wrapped "Runic Gloves" / "of Serration" across two lines
        const second = nameCandidates[1];
        if (second && !/^(ancestral|horadric|legendary|unique|rare|magic|requires|socket)/i.test(second) && nameCandidates[0].length < 30) {
          item.name = nameCandidates[0] + ' ' + second;
        }
      }
      item.name = cleanGearName(item.name || 'Imported Item').slice(0, 80);
    } else {
      item.name = titleText.slice(0, 80);
    }
    if (flavorBits.length) item.notes = 'Lore: ' + flavorBits.join(' ').replace(/\s+/g, ' ').trim();

    // Defaults + warnings
    if (!item.rarity) { item.rarity = 'Legendary'; warnings.push('Rarity not detected — defaulted to Legendary.'); }
    let slot = item.slot;
    if (slot === 'ring') { slot = opts.defaultSlot === 'ring2' ? 'ring2' : 'ring1'; }
    if (!slot) {
      if (item.stats.weaponDps) slot = 'mainhand';
      else slot = opts.defaultSlot || 'helm';
      warnings.push('Item slot not clearly detected — please confirm the slot.');
    }
    item.slot = slot;
    item.naturalSlot = slot;
    item.compareSlot = slot;
    item.twoHanded = !RANGED_WORDS.some(w => new RegExp('\\b' + w + '\\b', 'i').test(rawText)) &&
      slot === 'mainhand' && TWO_HAND_WORDS.some(w => new RegExp('(^|[^a-z])' + w.replace(/[-\s]/g, '[-\\s]?') + '([^a-z]|$)', 'i').test(rawText));

    // Weapon DPS may be given as a damage range + attacks per second.
    if (!item.stats.weaponDps && item.stats.weaponDps !== 0) { /* no-op for clarity */ }
    if (!item.stats.weaponDps) {
      const allText = lines.join(' ');
      const dmgRange = allText.match(/(\d[\d,]*)\s*-\s*(\d[\d,]*)\s*damage(?:\s*per\s*hit)?/i);
      const aps = allText.match(/([\d.]+)\s*attacks?\s*per\s*second/i);
      if (dmgRange && aps) {
        item.stats.weaponDps = round(((num(dmgRange[1]) + num(dmgRange[2])) / 2) * num(aps), 1);
        warnings.push('Weapon DPS was estimated from damage range × attacks per second.');
      }
    }

    // Header-sourced weapon DPS is stored on item.stats during the header pass; carry it into the
    // canonical parsed stats before they replace item.stats below.
    if (item._weaponDpsDetected && item.stats.weaponDps) parsed.stats.weaponDps = item.stats.weaponDps;
    // Every affix line becomes its own row, so duplicate rolls (two Life affixes, an innate roll
    // plus a tempered one) stay separate instead of being merged into one number.
    const statRows = [];
    for (let i = 0; i < parsed.affixLog.length; i++) {
      const rec = parsed.affixLog[i], c = rec.c;
      if (!c || !c.ok || c.type !== 'stat') continue;
      statRows.push({ key: c.key, value: round(num(c.value), 2), tempered: i === temperedIndex, orange: false });
    }
    if (parsed.stats.weaponDps) statRows.unshift({ key: 'weaponDps', value: round(num(parsed.stats.weaponDps), 2), tempered: false, orange: false });
    item.statRows = statRows;
    const aggregated = {};
    for (const r of statRows) aggregated[r.key] = round(num(aggregated[r.key]) + r.value, 2);
    item.stats = aggregated;
    item.multipliers = parsed.multipliers;

    // Unmodeled but recognized-ish affixes (text starts with + or x but did not match a tracked stat).
    // Only include lines from the affix zone (before aspect title), not the aspect text itself.
    const affixZoneEnd = aspectStart >= 0 ? aspectStart : lines.length;
    for (const u of parsed.unmodeled) {
      const idx = lines.findIndex(l => l === u.raw);
      if (idx >= 0 && idx < affixZoneEnd) item.otherStats.push({ text: (u.tempered ? 'Tempered affix: ' : '') + u.raw });
    }
    // Deduplicate
    const seen = new Set();
    item.otherStats = item.otherStats.filter(o => { if (seen.has(o.text)) return false; seen.add(o.text); return true; });

    // Socketed gems: reference only, never part of the item's stat totals.
    if (gemLines.length) {
      const counts = new Map();
      for (const g of gemLines) counts.set(g, (counts.get(g) || 0) + 1);
      for (const [text, n] of counts) item.otherStats.push({ text: 'Socketed gem: ' + text + (n > 1 ? ' ×' + n : '') });
      item.sockets = Math.max(item.sockets, gemLines.length);
      warnings.push('Socketed gems (' + gemLines.length + ') are listed for reference only and were not added to the stats.');
    }

    if (!parsed.affixes.length && !parsed.unmodeled.length) warnings.push('No affixes were recognized. Edit the raw text or add stats manually.');
    if (!item.stats.weaponDps && slot === 'mainhand') warnings.push('No weapon DPS detected for this Main Hand item.');
    if (parsed.unmodeled.length) warnings.push(parsed.unmodeled.length + ' affix line(s) were not modeled — review them in the "tracked only" list.');

    delete item._weaponDpsDetected;
    // Confidence is a rough heuristic for the import review screen.
    let conf = 0;
    if (item.name) conf += 15;
    if (item.rarity) conf += 10;
    if (item.slot) conf += 15;
    if (item.itemPower) conf += 10;
    if (parsed.affixes.length) conf += Math.min(35, parsed.affixes.length * 9);
    if (parsed.unmodeled.length === 0) conf += 10;
    if (!warnings.length) conf += 5;
    return { item, parsed, warnings, lines, confidence: Math.min(100, conf) };
  }

  /* =====================================================================
     CHARACTER STATS SHEET PARSER
     ===================================================================== */

  function ratingFromResPercent(pct) {
    // Invert res / (res * 10/9 + 2000) = pct for users whose sheet shows percentages.
    const p = Math.min(0.899, Math.max(0, pct / 100));
    return round((p * 2000) / (1 - p * (10 / 9)), 0);
  }

  const NUM = '([+-]?\\d[\\d,]*(?:\\.\\d+)?)\\s*(%?)';
  const SHEET_RULES = [
    { key: 'weaponDps', label: 'Weapon Damage / DPS', patterns: [
      new RegExp('weapon\\s*(?:damage|dps)(?:\\s*\\(dps\\))?[^0-9+\\-]{0,18}' + NUM, 'i'),
      new RegExp('damage\\s*per\\s*second[^0-9+\\-]{0,12}' + NUM, 'i'),
    ] },
    { key: 'attackSpeed', label: 'Attack Speed Bonus', patterns: [
      new RegExp('attack\\s*speed(?:\\s*bonus)?[^0-9%+\\-]{0,16}' + NUM, 'i'),
    ], special: 'attackSpeed' },
    { key: 'critChance', label: 'Critical Strike Chance', patterns: [
      new RegExp('critical\\s*(?:strike|hit)\\s*chance[^0-9%+\\-]{0,16}' + NUM, 'i'),
      new RegExp('crit\\s*chance[^0-9%+\\-]{0,12}' + NUM, 'i'),
    ] },
    { key: 'critDamage', label: 'Critical Strike Damage', patterns: [
      new RegExp('critical\\s*(?:strike|hit)\\s*damage(?!\\s*multiplier)[^0-9%+\\-]{0,16}' + NUM, 'i'),
      new RegExp('crit\\s*damage(?!\\s*multiplier)[^0-9%+\\-]{0,12}' + NUM, 'i'),
    ] },
    { key: 'vulnerableDamage', label: 'Vulnerable Damage', patterns: [
      new RegExp('vulnerable\\s*damage(?!\\s*multiplier)[^0-9%+\\-]{0,16}' + NUM, 'i'),
    ] },
    { key: 'overpowerChance', label: 'Overpower Chance', patterns: [
      new RegExp('overpower\\s*chance[^0-9%+\\-]{0,14}' + NUM, 'i'),
    ] },
    { key: 'overpowerDamage', label: 'Overpower Damage', patterns: [
      new RegExp('overpower\\s*damage[^0-9%+\\-]{0,16}' + NUM, 'i'),
    ] },
    { key: 'allDamage', label: 'All Damage', patterns: [
      new RegExp('\\ball\\s*damage(?:\\s*bonus)?[^0-9%+\\-]{0,14}' + NUM, 'i'),
    ] },
    { key: 'typing', label: 'Typed Damage Bonus', special: 'typed', patterns: [
      new RegExp('\\b(physical|fire|cold|lightning|poison|shadow|holy)\\s*damage(?:\\s*bonus)?\\s*[:=]?\\s*' + NUM + '(?!\\s*per)', 'i'),
    ] },
    { key: 'life', label: 'Maximum Life', patterns: [
      new RegExp('(?:maximum\\s+)?life(?!\\s*(?:on\\s*hit|per\\s*(?:hit|second)|regen|steal|after))[^0-9+\\-]{0,16}' + NUM, 'i'),
    ] },
    { key: 'armor', label: 'Armor', patterns: [
      new RegExp('\\barmor(?!\\s*(?:penetration|from))[^0-9+\\-]{0,14}' + NUM, 'i'),
    ] },
    { key: 'dr', label: 'Damage Reduction', patterns: [
      new RegExp('damage\\s*reduction[^0-9%+\\-]{0,14}' + NUM, 'i'),
    ], special: 'dr' },
    { key: 'dodge', label: 'Dodge Chance', patterns: [
      new RegExp('dodge(?:\\s*chance)?[^0-9%+\\-]{0,12}' + NUM, 'i'),
    ] },
    { key: 'cdr', label: 'Cooldown Reduction', patterns: [
      new RegExp('cooldown\\s*reduction[^0-9%+\\-]{0,14}' + NUM, 'i'),
    ] },
    { key: 'resourceCostReduction', label: 'Resource Cost Reduction', patterns: [
      new RegExp('resource\\s*cost\\s*reduction[^0-9%+\\-]{0,14}' + NUM, 'i'),
    ] },
    { key: 'luckyHit', label: 'Lucky Hit Chance', patterns: [
      new RegExp('lucky\\s*hit(?:\\s*chance)?[^0-9%+\\-]{0,14}' + NUM, 'i'),
    ] },
    { key: 'info', label: 'Attack Power / Toughness', special: 'info', patterns: [
      new RegExp('attack\\s*power[^0-9+\\-]{0,14}' + NUM, 'i'),
      new RegExp('toughness[^0-9+\\-]{0,14}' + NUM, 'i'),
    ] },
  ];
  const RES_LABELS = { physical: 'Physical Resistance', fire: 'Fire Resistance', cold: 'Cold Resistance', lightning: 'Lightning Resistance', poison: 'Poison Resistance', shadow: 'Shadow Resistance' };
  const ATTR_RULES = [
    { key: 'str', attr: 'strength', label: 'Strength', re: new RegExp('^\\s*strength\\b[^0-9+\\-]{0,12}' + NUM, 'i') },
    { key: 'dex', attr: 'dexterity', label: 'Dexterity', re: new RegExp('^\\s*dexterity\\b[^0-9+\\-]{0,12}' + NUM, 'i') },
    { key: 'int', attr: 'intelligence', label: 'Intelligence', re: new RegExp('^\\s*intelligence\\b[^0-9+\\-]{0,12}' + NUM, 'i') },
    { key: 'will', attr: 'willpower', label: 'Willpower', re: new RegExp('^\\s*willpower\\b[^0-9+\\-]{0,12}' + NUM, 'i') },
  ];
  // Loose fallback for values displaced onto their own line by OCR.
  const LABEL_PATTERNS = [
    [/^weapon\s*(?:damage|dps)\b/i, 'weaponDps'], [/^attack\s*speed(?:\s*bonus)?\b/i, 'attackSpeed'],
    [/^critical\s*(?:strike|hit)\s*chance\b/i, 'critChance'], [/^critical\s*(?:strike|hit)\s*damage\b/i, 'critDamage'],
    [/^vulnerable\s*damage\b/i, 'vulnerableDamage'], [/^overpower\s*chance\b/i, 'overpowerChance'], [/^overpower\s*damage\b/i, 'overpowerDamage'],
    [/^all\s*damage\b/i, 'allDamage'], [/^(?:maximum\s+)?life\b/i, 'life'], [/^armor\b/i, 'armor'],
    [/^damage\s*reduction\b/i, 'dr'], [/^dodge(?:\s*chance)?\b/i, 'dodge'], [/^cooldown\s*reduction\b/i, 'cdr'],
    [/^resource\s*cost\s*reduction\b/i, 'resourceCostReduction'], [/^lucky\s*hit(?:\s*chance)?\b/i, 'luckyHit'],
  ];

  function parseNumberToken(tok) { return num(String(tok).replace(/,/g, '').replace(/%/g, '')); }

  function parseSheet(rawText, opts) {
    opts = opts || {};
    const lines = basicLines(rawText).map(l => l.replace(/^[\s\u2022\u25CF\u25E6\u00B7\u2219\u2726\u2605\u2606\u25C6\u25C7>]+/, '').trim()).filter(Boolean);
    const sheet = {};
    const found = [];
    const warnings = [];
    const info = {};
    const attributes = {};
    const linesUsed = [];
    const lineHasKey = new Set();

    // First: extract every stat using per-line regex rules.
    for (const line of lines) {
      for (const attr of ATTR_RULES) {
        const m = line.match(attr.re);
        if (m) {
          attributes[attr.key] = parseNumberToken(m[1]);
          linesUsed.push(attr.label + ' = ' + attributes[attr.key]);
        }
      }
      for (const rule of SHEET_RULES) {
        for (const re of rule.patterns) {
          const m = line.match(re);
          if (!m) continue;
          if (rule.special === 'typed') {
            const type = m[1].toLowerCase();
            const val = parseNumberToken(m[2]);
            const key = DMG_STATS[type];
            if (key && sheet[key] == null) { sheet[key] = val; found.push({ key, label: type[0].toUpperCase() + type.slice(1) + ' Damage', value: val, line }); }
            continue;
          }
          let val = parseNumberToken(m[1]);
          const pct = m[2] === '%';
          if (rule.special === 'info') {
            if (/attack\s*power/i.test(line)) info.attackPower = val; else info.toughness = val;
            continue;
          }
          if (rule.special === 'attackSpeed') {
            // A value like 1.45 without % is attacks per second, not the bonus percentage.
            if (!pct && val < 10) {
              if (!warnings.some(w => /Attacks per second/.test(w))) warnings.push('Sheet shows Attacks per Second (not Attack Speed Bonus %). Enter the Attack Speed Bonus manually if needed.');
              continue;
            }
          }
          if (rule.special === 'dr' && val > 95) continue;
          if (sheet[rule.key] != null) continue;
          sheet[rule.key] = val;
          lineHasKey.add(rule.key);
          found.push({ key: rule.key, label: rule.label, value: val, line });
          break;
        }
      }
      // Resistances: "Fire Resistance 1,600" or "Resistance to Fire 1,600"
      for (const [type, key] of Object.entries(RES_STATS)) {
        const name = type;
        const re1 = new RegExp('\\b' + name + '\\s*resistance[^0-9+\\-]{0,14}' + NUM, 'i');
        const re2 = new RegExp('resistance\\s*to\\s*' + name + '[^0-9+\\-]{0,14}' + NUM, 'i');
        const m = line.match(re1) || line.match(re2);
        if (m && sheet[key] == null) {
          let val = parseNumberToken(m[1]);
          if (m[2] === '%' || (/^\s*[\d.]+\s*%/.test(m[0].slice(m[0].toLowerCase().indexOf(name) + name.length).replace(/^[^0-9]*/, '')))) {
            val = ratingFromResPercent(val);
            warnings.push(RES_LABELS[type] + ' was shown as a percentage; converted to an approximate rating (' + val + ').');
          }
          sheet[key] = val;
          found.push({ key, label: RES_LABELS[type], value: val, line });
        }
      }
    }

    // Attribute labels may wrap onto a second line; scan all lines too (not just anchors at line start).
    // Also support "Strength: 2,450" preceded by column text by using a loose search when not yet found.
    for (const attr of ATTR_RULES) {
      if (attributes[attr.key] != null) continue;
      const re = new RegExp('\\b' + attr.attr + '\\b[^0-9+\\-]{0,10}' + NUM, 'i');
      for (const line of lines) {
        const m = line.match(re);
        if (m) { attributes[attr.key] = parseNumberToken(m[1]); linesUsed.push(attr.label + ' = ' + attributes[attr.key]); break; }
      }
    }

    // Second pass: labels whose values OCR placed on a separate line.
    const missingLabels = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const [labelRe, key] of LABEL_PATTERNS) {
        if (!labelRe.test(line) || sheet[key] != null) continue;
        const rest = line.replace(labelRe, '').trim();
        if (/\d/.test(rest)) continue; // value was on the same line but failed the strict regex
        // Look at the next non-empty line for a bare number.
        const next = lines[i + 1] || '';
        const nm = next.match(/^\s*([+-]?\d[\d,]*(?:\.\d+)?)\s*(%?)\s*$/);
        if (nm) {
          if (key === 'attackSpeed' && nm[2] !== '%' && num(nm[1]) < 10) continue;
          if (key === 'dr' && num(nm[1]) > 95) continue;
          const val = parseNumberToken(nm[1]);
          sheet[key] = val;
          const foundRule = SHEET_RULES.find(r => r.key === key);
          found.push({ key, label: foundRule ? foundRule.label : key, value: val, line: line + ' ' + next });
          i++; // consumed next line
        } else if (missingLabels.indexOf(key) < 0) {
          missingLabels.push(key);
        }
        break;
      }
    }

    // Primary stat for the chosen class (or a best guess from whichever attributes were detected).
    const classId = opts.classId;
    const cls = DATA && classId ? DATA.classes.find(c => c.id === classId) : null;
    let primaryKey = cls ? cls.primary : null;
    if (!primaryKey) {
      // With no class provided, choose the largest detected attribute as the primary.
      const entries = Object.entries(attributes);
      if (entries.length) primaryKey = entries.sort((a, b) => b[1] - a[1])[0][0];
    }
    if (primaryKey && attributes[primaryKey] != null) {
      sheet.mainStat = attributes[primaryKey];
      found.push({ key: 'mainStat', label: (cls ? cls.primaryLabel : primaryKey), value: attributes[primaryKey], line: '' });
    } else if (primaryKey) {
      missingLabels.push('mainStat');
    }

    // Sort found in canonical sheet order for display.
    const order = ['weaponDps', 'attackSpeed', 'mainStat', 'critChance', 'critDamage', 'vulnerableDamage', 'overpowerChance', 'overpowerDamage', 'allDamage', 'dmgPhysical', 'dmgFire', 'dmgCold', 'dmgLightning', 'dmgPoison', 'dmgShadow', 'dmgHoly', 'life', 'armor', 'dr', 'dodge', 'resPhysical', 'resFire', 'resCold', 'resLightning', 'resPoison', 'resShadow', 'cdr', 'resourceCostReduction', 'luckyHit'];
    found.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
    const foundKeys = new Set(found.map(f => f.key));
    const expected = ['weaponDps', 'attackSpeed', 'mainStat', 'critChance', 'critDamage', 'vulnerableDamage', 'life', 'armor', 'dr', 'resPhysical', 'resFire', 'resCold', 'resLightning', 'resPoison', 'resShadow'];
    const missing = expected.filter(k => !foundKeys.has(k));
    const label = k => (DATA ? k : k);
    if (!lines.length) warnings.push('No text to parse.');
    if (!found.length && lines.length) warnings.push('No stat-sheet fields were recognized. Check the raw text and formatting.');
    if (missing.length) warnings.push('Not detected: ' + missing.map(k => k === 'mainStat' && cls ? cls.primaryLabel : ({ weaponDps: 'Weapon Damage', attackSpeed: 'Attack Speed Bonus', critChance: 'Crit Chance', critDamage: 'Crit Damage', vulnerableDamage: 'Vulnerable Damage', life: 'Life', armor: 'Armor', dr: 'Damage Reduction', resPhysical: 'Physical Res', resFire: 'Fire Res', resCold: 'Cold Res', resLightning: 'Lightning Res', resPoison: 'Poison Res', resShadow: 'Shadow Res' }[k] || k)).join(', ') + '. You can enter them manually.');
    if (missingLabels.length) warnings.push('Label(s) found without a clear value: ' + missingLabels.join(', ') + '.');

    return { sheet, found, missing, warnings, attributes, info, lines, linesUsed, mainStatKey: primaryKey || null };
  }

  // Extract a few suggested [x] multipliers from an aspect/power text for the "model this" helper.
  function suggestAspectMultipliers(text) {
    if (!text) return [];
    const out = [];
    const cleaned = normalizeText(text).replace(/[\u2013\u2014]/g, '-');
    // Patterns like "55%[x]", "55% [x]", "x[40 - 60]%", "x55%", plus OCR noise "48%)x|" / "48%|x]".
    const re1 = /(\d+(?:\.\d+)?)\s*%\s*[\[(|)]?\s*[xX]\s*[\])|]?/g;
    let m;
    while ((m = re1.exec(cleaned))) {
      const start = Math.max(0, m.index - 36), end = Math.min(cleaned.length, m.index + 60);
      const label = cleaned.slice(start, end).replace(/\s+/g, ' ').trim();
      out.push({ value: num(m[1]), bucket: /critical/i.test(label) ? 'crit' : /vulnerable/i.test(label) ? 'vuln' : 'global', label });
      if (out.length >= 4) break;
    }
    if (!out.length) {
      const re2 = /\bx\s*\[?\s*(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*\]?\s*%/gi;
      while ((m = re2.exec(cleaned))) {
        const val = m[2] ? (num(m[1]) + num(m[2])) / 2 : num(m[1]);
        const start = Math.max(0, m.index - 20), end = Math.min(cleaned.length, m.index + 50);
        const label = cleaned.slice(start, end).replace(/\s+/g, ' ').trim();
        out.push({ value: round(val, 1), bucket: 'global', label });
        if (out.length >= 3) break;
      }
    }
    return out;
  }

  return {
    parseGear, parseSheet, suggestAspectMultipliers, normalizeText, gearLines,
    ratingFromResPercent,
    _test: { classifyAffix, affixCore, looksLikeAffix, extractAffixValue, isAspectTitle },
  };
});
