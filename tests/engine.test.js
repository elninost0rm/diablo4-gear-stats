/* Dependency-free regression checks for the data, calculation engine and text parsers.
   Run from the project folder with:  node tests/engine.test.js  */
'use strict';
const assert = require('assert');
const path = require('path');

global.window = global;
require(path.join(__dirname, '..', 'js', 'data.js'));
const E = require(path.join(__dirname, '..', 'js', 'engine.js'));
const P = require(path.join(__dirname, '..', 'js', 'parser.js'));
require(path.join(__dirname, '..', 'js', 'demo.js'));

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok  ' + name);
  } catch (err) {
    console.error('FAIL  ' + name + '\n      ' + err.message);
    process.exitCode = 1;
  }
}
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' expected ' + b + ' +/- ' + tol + ', got ' + a);

console.log('Data');
test('45 Talisman sets: 8 classes x 5 plus 5 All-Class sets', () => {
  assert.strictEqual(D4_DATA.talismanSets.length, 45);
  const by = {};
  for (const s of D4_DATA.talismanSets) by[s.class] = (by[s.class] || 0) + 1;
  for (const cls of ['Barbarian', 'Druid', 'Necromancer', 'Paladin', 'Rogue', 'Sorcerer', 'Spiritborn', 'Warlock']) {
    assert.strictEqual(by[cls], 5, cls);
  }
  assert.strictEqual(by['All Classes'], 5);
  assert.strictEqual(D4_DATA.talismanSets.filter(s => s.class !== 'All Classes').length, 40);
});

test('class sets use 2/3/5 bonuses; All-Class sets use tiers within 2/3', () => {
  for (const s of D4_DATA.talismanSets) {
    const tiers = Object.keys(s.bonuses).sort();
    if (s.class === 'All Classes') {
      assert.ok(tiers.length >= 1 && tiers.every(t => t === '2' || t === '3'), s.name + ': ' + tiers.join('/'));
      assert.ok(tiers.includes('2'), s.name + ' must have a 2-piece bonus');
    } else {
      assert.deepStrictEqual(tiers, ['2', '3', '5'], s.name);
    }
    for (const tier of tiers) assert.ok(s.bonuses[tier].text && s.bonuses[tier].text.length > 5, s.name + ' tier ' + tier);
  }
});

test('five seals expose the expected charm slot counts', () => {
  assert.deepStrictEqual(D4_DATA.seals.map(s => s.id + ':' + s.slots), ['magic:3', 'rare:4', 'legendary:5', 'ancestral:6', 'mythic:6']);
});

console.log('Demo build calculations');
const demo = D4Demo.makeDemoState();
const dd = E.computeDerived(demo);

test('demo headline values match the published demo snapshot', () => {
  close(dd.dps, 12591172.411, 1, 'DPS');
  close(dd.ehp, 160577.6386, 0.1, 'EHP');
  close(dd.defense.life, 32200, 0.01, 'Life');
  close(dd.defense.armor, 9921, 0.01, 'Armor');
  close(dd.defense.armorDR, 0.5940244, 0.0001, 'Armor DR');
  close(dd.totals.weaponDps, 5240, 0.01, 'Weapon DPS');
  close(dd.totals.critChance, 66, 0.01, 'Crit chance');
  close(dd.totals.critDamage, 451, 0.01, 'Crit damage');
  assert.strictEqual(Object.keys(demo.gear).length, 9);
  assert.strictEqual((demo.candidates || []).length, 4);
});

test('Talisman demo: 6/6 charms used, Horadric jewelry adds +1 Slaughter', () => {
  const t = E.talismanResult(demo);
  assert.strictEqual(t.seal.id, 'mythic');
  assert.strictEqual(t.slots, 6);
  assert.strictEqual(t.used, 6);
  assert.strictEqual(t.over, false);
  const counts = Object.fromEntries(t.sets.filter(s => s.count > 0).map(s => [s.set.name, s.count]));
  assert.deepStrictEqual(counts, { "Sescheron's Fury": 5, Slaughter: 2 });
  const slaughter = t.sets.find(s => s.set.name === 'Slaughter');
  assert.deepStrictEqual(slaughter.tiers.map(q => [q.tier, q.active]), [[2, true], [3, false]]);
  assert.ok(t.multipliers.some(m => m.name === "Sescheron's Fury 5pc"));
  close(t.stats.lifePct, 40, 0.001, 'lifePct from Sescheron 3pc');
  close(t.stats.attackSpeed, -25, 0.001, 'attack speed trade-off');
});

test('Seal slot cap flags over-cap and Diamond Mind lowers thresholds', () => {
  const capped = E.clone(demo);
  capped.talisman.seal = 'magic';
  const t1 = E.talismanResult(capped);
  assert.strictEqual(t1.slots, 3);
  assert.strictEqual(t1.over, true, '6 charms on a 3-slot seal is over cap');
  const four = E.clone(demo);
  four.talisman.charms = { "sescheron-s-fury": 4 };
  four.talisman.jewelry = {};
  const before = E.talismanResult(four).sets.find(s => s.set.name === "Sescheron's Fury");
  assert.strictEqual(before.tiers.find(q => q.tier === 5).active, false, '4 charms normally miss the 5pc');
  four.talisman.diamondMind = true;
  const after = E.talismanResult(four).sets.find(s => s.set.name === "Sescheron's Fury");
  assert.strictEqual(after.tiers.find(q => q.tier === 5).active, true, 'Diamond Mind lowers the 5pc threshold to 4');
  assert.strictEqual(after.tiers.find(q => q.tier === 2).effectiveNeed, 2, 'threshold never drops below 2');
});

console.log('Weapon, upgrade and equip rules');
test('weapon DPS rules: single, dual-wield average and Ranged fallback', () => {
  const s = E.clone(demo);
  close(E.computeDerived(s).totals.weaponDps, 5240, 0.01);

  s.gear.offhand = E.blankItem('offhand', 'Legendary');
  s.gear.offhand.stats.weaponDps = 4000;
  close(E.computeDerived(s).totals.weaponDps, (5240 + 4000) / 2, 0.01, 'dual wield');

  delete s.gear.mainhand; delete s.gear.offhand;
  s.gear.ranged = E.blankItem('ranged', 'Legendary');
  s.gear.ranged.stats.weaponDps = 3000;
  close(E.computeDerived(s).totals.weaponDps, 3000, 0.01, 'ranged fallback');
  assert.ok(E.computeDerived(s).dps > 0, 'ranged weapon enables a DPS index');
});

test('candidate ranking picks damage and survivability winners', () => {
  const ranked = E.rankCandidates(demo);
  assert.strictEqual(ranked.damage[0].candidate.name, 'Signet of the Unbroken');
  close(ranked.damage[0].result.dpsPct, 5.0, 0.01);
  assert.strictEqual(ranked.survival[0].candidate.name, "Harrogath's Heartplate");
  close(ranked.survival[0].result.ehpPct, 4.6, 0.01);
  const gloves = ranked.damage.find(r => r.candidate.name === 'Runic Gloves of Ferocity');
  close(gloves.result.dpsPct, 3.5, 0.01);
  close(gloves.result.ehpPct, 2.05, 0.01);
});

test('two-handed weapon blocks Off-Hand, and a two-hander equips by clearing Off-Hand', () => {
  const cand = demo.candidates.find(c => c.name === 'Obsidian Warcleaver');
  assert.ok(E.equipConflict(demo, { ...cand, compareSlot: 'offhand' }, 'offhand').length > 0);
  const s = E.clone(demo);
  s.gear.offhand = E.blankItem('offhand', 'Legendary');
  const c2 = { ...E.clone(cand), id: 'cand_test_2h', compareSlot: 'mainhand' };
  s.candidates.push(c2);
  const eq = E.equipCandidate(s, c2.id);
  assert.strictEqual(eq.state.gear.mainhand.name, 'Obsidian Warcleaver');
  assert.ok(!Object.prototype.hasOwnProperty.call(eq.state.gear, 'offhand'), 'offhand key removed, not null');
  assert.ok(eq.state.candidates.some(c => c.name === 'Colossus Cleaver' && c.compareSlot === 'mainhand'), 'old main hand moved to bag');
  assert.ok(eq.state.candidates.some(c => c.slot === 'offhand'), 'old off-hand moved to bag');
});

test('masterwork comparison basis: equal investment vs base vs as entered', () => {
  const s = D4Demo.makeDemoState();
  const cand = E.clone(s.candidates.find(c => c.name === 'Signet of the Unbroken'));
  cand.id = 'cand_mw';
  cand.compareSlot = 'ring1';
  cand.masterwork = 0;
  s.gear.ring1.masterwork = 8;
  const withBasis = basis => {
    const st = E.clone(s);
    st.model = { ...(st.model || {}), mwBasis: basis };
    return E.compareCandidate(st, cand, 'ring1');
  };
  const entered = withBasis('entered');
  const equal = withBasis('equal');
  const base = withBasis('base');
  close(equal.mwFactor, 1.4, 0.001, 'rank 8 = +40%');
  assert.ok(equal.dpsPct > entered.dpsPct, 'scaling the candidate up must improve its delta');
  assert.ok(base.current.dps < entered.current.dps, 'base strips masterwork from the equipped item');
  close(entered.mwFactor, 1, 1e-9);
});

test('equipping a ring candidate moves the replaced ring into the bag', () => {
  const signet = demo.candidates.find(c => c.name === 'Signet of the Unbroken');
  const oldRing1 = demo.gear.ring1.name;
  const n0 = demo.candidates.length;
  const eq = E.equipCandidate(demo, signet.id);
  assert.strictEqual(eq.state.gear.ring1.name, 'Signet of the Unbroken');
  assert.strictEqual(eq.state.candidates.length, n0, 'one removed, one replaced ring added');
  assert.strictEqual(eq.state.candidates[0].name, oldRing1);
  assert.ok(E.computeDerived(eq.state).dps > dd.dps, 'DPS rises after equipping the best ring');
});

console.log('Stats-sheet baseline maths');
test('sheet import rewrites baselines so totals match the sheet and preserves Weapon DPS from gear', () => {
  const parsed = P.parseSheet(D4Demo.SAMPLE_SHEET_TEXT, { classId: 'barbarian' });
  const values = Object.fromEntries(parsed.found.map(f => [f.key, E.num(f.value)]));
  const next = E.applySheetImport(demo, values);
  const d = E.computeDerived(next);
  assert.strictEqual(next.baseline.weaponDps, 0, 'no negative weapon DPS baseline');
  close(d.totals.weaponDps, 5240, 0.01);
  close(d.totals.allDamage, 200, 0.01);
  close(d.totals.critDamage, 451, 0.01);
  close(d.totals.critChance, 66, 0.01);
  close(d.defense.life, 32200, 0.5);
  close(d.defense.armor, 9921, 0.5);
  for (const [k, v] of Object.entries({ physical: 1470, fire: 1570, cold: 1420, lightning: 1520, poison: 1470, shadow: 1420 })) {
    close(d.res[k], v, 0.01, 'res ' + k);
  }
  // Once a baseline is solved, re-importing the same sheet is idempotent.
  const again = E.applySheetImport(next, values);
  const d2 = E.computeDerived(again);
  close(d2.dps, d.dps, 0.01, 'idempotent DPS');
  close(d2.ehp, d.ehp, 0.01, 'idempotent EHP');
});

test('sheet imported before the weapon does not stack weapon DPS later', () => {
  let s = D4Demo.makeBlankState();
  const parsed = P.parseSheet(D4Demo.SAMPLE_SHEET_TEXT, { classId: 'barbarian' });
  const values = Object.fromEntries(parsed.found.map(f => [f.key, E.num(f.value)]));
  s = E.applySheetImport(s, values);
  close(E.computeDerived(s).totals.weaponDps, 5240, 0.01, 'sheet weapon value before a weapon exists');
  s.gear.mainhand = E.blankItem('mainhand', 'Legendary');
  s.gear.mainhand.stats.weaponDps = 3000;
  close(E.computeDerived(s).totals.weaponDps, 3000, 0.01, 'equipped weapon replaces the sheet value, never adds to it');
});

test('setCharacterTotal follows gear changes and never stores negative Weapon DPS', () => {
  let s = E.setCharacterTotal(demo, 'allDamage', 260);
  close(E.computeDerived(s).totals.allDamage, 260, 0.01);
  s = E.setCharacterTotal(s, 'weaponDps', 4000); // ignored while a weapon is equipped
  assert.strictEqual(s.baseline.weaponDps, 0);
  close(E.computeDerived(s).totals.weaponDps, 5240, 0.01);
  // life% gear: moving the sheet Life total keeps the total when gear does not change
  s = E.setCharacterTotal(demo, 'life', 35000);
  close(E.computeDerived(s).defense.life, 35000, 0.5);
  // single resistance totals are solved independently without wiping other baselines
  s = E.setCharacterTotal(demo, 'resCold', 2000);
  const d = E.computeDerived(s);
  close(d.res.cold, 2000, 0.01);
  close(d.res.fire, 1570, 0.01, 'other resistance untouched');
});

console.log('Text parsers');
test('gear sample: chest with armor, four stats, tempered affix and aspect', () => {
  const r = P.parseGear(D4Demo.SAMPLE_GEAR_TEXT);
  assert.strictEqual(r.item.name, "Harrogath's Heartplate");
  assert.strictEqual(r.item.rarity, 'Legendary');
  assert.strictEqual(r.item.naturalSlot, 'chest');
  assert.strictEqual(r.item.compareSlot, 'chest');
  assert.strictEqual(r.item.armor, 1720);
  assert.strictEqual(r.item.itemPower, 900);
  // The 5th affix is its own row, flagged as the temper, and still counts in the item's totals.
  assert.deepStrictEqual(r.item.stats, { str: 195, life: 1750, armor: 380, resAll: 100, dr: 9.5 });
  const drRow = r.item.statRows.find(x => x.key === 'dr');
  assert.strictEqual(drRow.tempered, true);
  assert.strictEqual(r.item.statRows.filter(x => x.tempered).length, 1);
  assert.ok(r.item.aspectName.length > 0);
});

test('weapon sample: two-hander with DPS, stats and crit multiplier', () => {
  const r = P.parseGear(D4Demo.SAMPLE_WEAPON_TEXT);
  assert.strictEqual(r.item.name, 'Obsidian Warcleaver');
  assert.strictEqual(r.item.naturalSlot, 'mainhand');
  assert.strictEqual(r.item.twoHanded, true);
  assert.strictEqual(r.item.stats.weaponDps, 5610);
  assert.strictEqual(r.item.multipliers.length, 1);
  assert.deepStrictEqual(r.item.multipliers[0], { name: 'Critical Strike Damage Multiplier', bucket: 'crit', value: 28 });
  assert.strictEqual(r.item.stats.allDamage, 30);
  assert.strictEqual(r.item.statRows.find(x => x.key === 'allDamage').tempered, true);
});

test('stats-sheet parser detects all 25 sample rows across both columns', () => {
  const r = P.parseSheet(D4Demo.SAMPLE_SHEET_TEXT, { classId: 'barbarian' });
  const found = Object.fromEntries(r.found.map(f => [f.key, f.value]));
  const expected = {
    weaponDps: 5240, attackSpeed: 25.9, mainStat: 2497, critChance: 66, critDamage: 451, vulnerableDamage: 180,
    overpowerChance: 32, overpowerDamage: 480, allDamage: 200, dmgPhysical: 35, life: 32200, armor: 9921, dr: 22.5,
    dodge: 3, resPhysical: 1470, resFire: 1570, resCold: 1420, resLightning: 1520, resPoison: 1470, resShadow: 1420,
    cdr: 36, resourceCostReduction: 15, luckyHit: 18,
  };
  for (const [k, v] of Object.entries(expected)) {
    assert.ok(found[k] != null, 'missing ' + k);
    close(found[k], v, 0.01, k);
  }
});

test('real screenshot: decorative unique title, wrapped cooldown roll, socketed gems, lore', () => {
  // Verbatim OCR (sparse layout) of an in-game "Tuskhelm of Joritz the Mighty" tooltip.
  const ocr = `TUSKHELM ©®F

|@RITZ THE

A

Ye

MIGHTY

Ancestral Unique Helm

900 Item Power

25 (@ +25) Quality

2,004 Armor

+139 Strength +[100 - 121]

+1,680 Maximum Life [1,226 - 1,450]

+5 Fury Regeneration +[3 - 4]

°

13.1% Cooldown Reduction [5.0 -

8.0]%

+1,550 Maximum Life [1,000 - 1,500]

When you gain Berserking while

already Berserk, you become more

enraged granting 48%)x| [40 - 50}%

increased damage, 6 Fury per second,

and 10% Cooldown Reduction.

@ +90 Strength

@ +90 Strength

As he fought with side by side with Raekor to

liberate the labor camp, Joritz claimed this`;
  const r = P.parseGear(ocr);
  assert.strictEqual(r.item.name, 'Tuskhelm of Joritz the Mighty');
  assert.strictEqual(r.item.rarity, 'Unique');
  assert.strictEqual(r.item.slot, 'helm');
  assert.strictEqual(r.item.itemPower, 900);
  assert.strictEqual(r.item.armor, 2004);
  // Socketed gems at the bottom are reference only: 139 Strength, not 139 + 2x90.
  // Two Life affixes stay as two rows; the 5th affix (+1,550) is the tempered one.
  assert.deepStrictEqual(r.item.stats, { str: 139, life: 3230, cdr: 13.1 });
  const lifeRows = r.item.statRows.filter(x => x.key === 'life');
  assert.strictEqual(lifeRows.length, 2);
  assert.deepStrictEqual(lifeRows.map(x => x.value).sort((a, b) => a - b), [1550, 1680]);
  assert.deepStrictEqual(lifeRows.filter(x => x.tempered).map(x => x.value), [1550]);
  assert.strictEqual(r.item.sockets, 2, 'two gem lines imply two filled sockets');
  assert.ok(r.item.otherStats.some(o => /Fury Regeneration/i.test(o.text)), 'fury regen kept as tracked-only');
  assert.ok(r.item.otherStats.some(o => /Socketed gem: \+90 Strength ×2/.test(o.text)), 'gems listed but not counted');

  assert.ok(r.item.aspectText.includes('48%'), r.item.aspectText);
  assert.ok(!/As he fought/i.test(r.item.aspectText), 'lore stays out of the power text');
  assert.ok(/^Lore: As he fought/.test(r.item.notes || ''), 'lore kept in notes');
  const sugg = P.suggestAspectMultipliers(r.item.aspectText);
  assert.strictEqual(sugg.length, 1);
  assert.strictEqual(sugg[0].value, 48);
  assert.strictEqual(sugg[0].bucket, 'global');
});

test('OCR noise tolerance: bullet glyphs, range brackets and stray slot words', () => {
  const noisy = `Runic Gloves of Serration
Ancestral Horadric
Legendary Gloves
900 Item Power
801 Armor
+177 Intelligence +[150 - 180]
+9.9% Attack Speed [8.0 - 10.0]%
+7.8% Critical Strike Chance [6.5 - 8.5]%
+61% Critical Strike Damage [57 - 75]%
+55%[x] [40 - 60]% Critical Strike Damage Multiplier
Art of the Bone Weaver:
Your Corpse and Bone Skills gain 10%[+] increased Critical Strike Chance and 55%[x] [40 - 60]% increased Critical Strike Damage.
Requires Level 70`;
  const r = P.parseGear(noisy);
  assert.strictEqual(r.item.name, 'Runic Gloves of Serration');
  assert.strictEqual(r.item.naturalSlot, 'gloves');
  assert.strictEqual(r.item.stats.int, 177);
  close(r.item.stats.attackSpeed, 9.9, 0.01);
  close(r.item.stats.critChance, 7.8, 0.01);
  close(r.item.stats.critDamage, 61, 0.01);
  // The multiplier is the 5th affix. Tempered flags cover modeled stats; the multiplier still counts.
  assert.strictEqual(r.item.multipliers.length, 1);
  assert.strictEqual(r.item.multipliers[0].value, 55);
});

console.log('\n' + passed + ' checks passed' + (process.exitCode ? ' (with failures)' : '') + '.');
