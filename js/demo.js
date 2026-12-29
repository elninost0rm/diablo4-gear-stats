/* Diablo IV Gear & Stats — demo build and sample import texts.
   The demo numbers are illustrative, not a claim about a real player's character. */
(function (root) {
  'use strict';
  const E = root.D4Engine;

  const SAMPLE_GEAR_TEXT = `Harrogath's Heartplate
Ancestral Horadric
Legendary Chest Armor
900 Item Power
1,720 Armor
+195 Strength +[170 - 210]
+1,750 Maximum Life +[1,400 - 1,800]
+380 Armor +[320 - 400]
+9.5% Damage Reduction [7.0 - 10.0]%
+100 All Resistances [80 - 120]
Aspect of the Iron Bulwark:
Gain 10%[x] increased damage for 6 seconds after casting a Shout Skill.
Requires Level 70`;

  const SAMPLE_WEAPON_TEXT = `Obsidian Warcleaver
Ancestral Legendary
Legendary Two-Hand Sword
900 Item Power
5,610 Damage Per Second
1,000 - 6,000 Damage Per Hit
1.00 Attacks per Second
+225 Strength +[190 - 240]
+95% Critical Strike Damage [75 - 100]%
+800 Maximum Life +[650 - 900]
+30% All Damage [24 - 36]%
x28% Critical Strike Damage Multiplier [24 - 32]%
Aspect of the Great Cleave:
Whirlwind deals 20%[x] increased damage and its size is increased.
Requires Level 70`;

  function item(over) {
    return E.normalizeItem({
      id: over.id, name: over.name, rarity: over.rarity || 'Legendary', slot: over.slot,
      naturalSlot: over.naturalSlot || over.slot, compareSlot: over.compareSlot || over.slot,
      itemPower: over.itemPower || 900, armor: over.armor || 0, masterwork: over.masterwork || 0,
      stats: over.stats || {}, multipliers: over.multipliers || [], aspectName: over.aspectName || '',
      aspectText: over.aspectText || '', sockets: over.sockets || 0, notes: over.notes || '',
      twoHanded: !!over.twoHanded, source: over.source || 'demo', otherStats: over.otherStats || [],
    });
  }

  function makeCandidates() {
    return [
      item({
        id: 'cand_chest_heartplate', name: "Harrogath's Heartplate", rarity: 'Legendary', slot: 'chest',
        itemPower: 900, armor: 1720, sockets: 2, aspectName: 'Aspect of the Iron Bulwark',
        aspectText: 'Gain 10%[x] increased damage for 6 seconds after casting a Shout Skill.',
        stats: { str: 195, life: 1750, armor: 380, dr: 9.5, resAll: 100 }, source: 'bag',
      }),
      item({
        id: 'cand_gloves_ferocity', name: 'Runic Gloves of Ferocity', rarity: 'Legendary', slot: 'gloves',
        itemPower: 900, armor: 820, sockets: 0, aspectName: 'Aspect of the Dire Whirlwind',
        aspectText: "Whirlwind's Critical Strike Chance is increased by 10%[+] and it deals 25%[x] increased damage.",
        stats: { str: 200, critChance: 8.5, critDamage: 72, attackSpeed: 9.5, life: 450 }, source: 'bag',
      }),
      item({
        id: 'cand_ring_unbroken', name: 'Signet of the Unbroken', rarity: 'Legendary', slot: 'ring',
        compareSlot: 'ring1', itemPower: 900, armor: 0, aspectName: 'Aspect of the Iron Bulwark',
        aspectText: 'Gain 10%[x] increased damage for 6 seconds after casting a Shout Skill.',
        stats: { str: 150, critChance: 6.8, critDamage: 55, vulnerableDamage: 40, life: 650 }, source: 'bag',
      }),
      item({
        id: 'cand_weapon_warcleaver', name: 'Obsidian Warcleaver', rarity: 'Legendary', slot: 'mainhand',
        itemPower: 900, armor: 0, twoHanded: true, sockets: 1, aspectName: 'Aspect of the Great Cleave',
        aspectText: 'Whirlwind deals 20%[x] increased damage and its size is increased.',
        stats: { weaponDps: 5610, str: 225, critDamage: 95, life: 800, allDamage: 30 }, source: 'bag',
      }),
    ];
  }

  function makeDemoState() {
    const gear = {
      helm: item({
        id: 'demo_helm', name: 'Visage of the Ember', slot: 'helm', armor: 1080, stats: { str: 160, life: 1250, critChance: 7.5, cdr: 8 },
        aspectName: 'Aspect of the Ember', aspectText: 'While Berserking, deal 15%[x] increased damage.',
      }),
      chest: item({
        id: 'demo_chest', name: "Harrogath's Bulwark", slot: 'chest', armor: 1620, sockets: 1,
        stats: { str: 175, life: 1500, armor: 320, dr: 7.5 },
        aspectName: 'Aspect of the Iron Bulwark', aspectText: 'Gain 10%[x] increased damage for 6 seconds after casting a Shout Skill.',
      }),
      gloves: item({
        id: 'demo_gloves', name: 'Runic Gloves of Serration', slot: 'gloves', armor: 801,
        stats: { str: 177, attackSpeed: 9.9, critChance: 7.8, critDamage: 61 },
        aspectName: 'Aspect of the Dire Whirlwind', aspectText: "Whirlwind's Critical Strike Chance is increased by 10%[+] and it deals 25%[x] increased damage.",
      }),
      pants: item({
        id: 'demo_pants', name: 'Tassets of the Colossus', slot: 'pants', armor: 1400, sockets: 2,
        stats: { str: 165, life: 1250, armor: 300, resAll: 150 },
        aspectName: 'Aspect of Might', aspectText: 'Basic Skills grant 20% Damage Reduction for 6 seconds.',
      }),
      boots: item({
        id: 'demo_boots', name: 'Earthshatter Treads', slot: 'boots', armor: 900, sockets: 0,
        stats: { str: 155, life: 900, resAll: 220, cdr: 6 },
        aspectName: 'Aspect of the Brawler', aspectText: 'Gain 10%[x] increased damage for 4 seconds after using a Brawling Skill.',
      }),
      amulet: item({
        id: 'demo_amulet', name: 'Emblem of the Warbringer', slot: 'amulet', armor: 0, sockets: 1,
        stats: { str: 150, critChance: 6.5, critDamage: 50, cdr: 10, allDamage: 25 },
        aspectName: 'Aspect of the Rampaging Beast', aspectText: 'Berserking grants 12%[x] increased damage.',
      }),
      ring1: item({
        id: 'demo_ring1', name: 'Band of the Unbroken', slot: 'ring1', naturalSlot: 'ring1', armor: 0, sockets: 1,
        stats: { str: 130, critChance: 6.0, critDamage: 45, vulnerableDamage: 35, life: 500 },
        aspectName: 'Aspect of the Expectant', aspectText: 'Basic Skills grant 5%[x] increased damage to your next Core Skill, stacking up to 5 times.',
      }),
      ring2: item({
        id: 'demo_ring2', name: 'Loop of Furious Echoes', slot: 'ring2', naturalSlot: 'ring2', armor: 0, sockets: 1,
        stats: { str: 125, critChance: 5.8, attackSpeed: 7.0, life: 600 },
        aspectName: 'Aspect of Echoing Fury', aspectText: 'Casting a Shout Skill grants 6% Attack Speed for 4 seconds, stacking up to 3 times.',
      }),
      mainhand: item({
        id: 'demo_mainhand', name: 'Colossus Cleaver', slot: 'mainhand', armor: 0, sockets: 2, twoHanded: true,
        stats: { weaponDps: 5240, str: 210, critDamage: 75, life: 800, allDamage: 30 },
        multipliers: [{ name: 'Critical Strike Damage Multiplier', bucket: 'crit', value: 25 }],
        aspectName: 'Aspect of the Great Cleave', aspectText: 'Whirlwind deals 20%[x] increased damage and its size is increased.',
      }),
    };

    return {
      version: 1,
      demo: true,
      buildName: 'Whirlwind Colossus',
      classId: 'barbarian',
      level: 70,
      damageType: 'physical',
      notes: 'Demo build — Season 16 Whirlwind Barbarian using 5pc Sescheron\'s Fury + 2pc Slaughter (one Slaughter charm + Horadric jewelry). Replace these numbers with your own imports.',
      baseline: {
        weaponDps: 0, attackSpeed: 34, mainStat: 1050, critChance: 32.4, critDamage: 220,
        vulnerableDamage: 145, overpowerChance: 32, overpowerDamage: 480, allDamage: 145,
        dmgPhysical: 35, dmgFire: 0, dmgCold: 0, dmgLightning: 0, dmgPoison: 0, dmgShadow: 0, dmgHoly: 0,
        life: 16200, lifePct: 0, armor: 3500, resAll: 0,
        resPhysical: 1100, resFire: 1200, resCold: 1050, resLightning: 1150, resPoison: 1100, resShadow: 1050,
        dr: 10, dodge: 3, cdr: 12, resourceCostReduction: 15, luckyHit: 18,
      },
      gear,
      talisman: {
        seal: 'mythic', diamondMind: false,
        charms: { 'sescheron-s-fury': 5, slaughter: 1 },
        jewelry: { slaughter: 1 },
        uptime: {},
      },
      multipliers: [
        { id: 'm_demo_1', name: 'Aspect of the Ember (while Berserking)', bucket: 'global', value: 15, uptime: 100, enabled: true },
        { id: 'm_demo_2', name: 'Iron Bulwark shout window', bucket: 'global', value: 10, uptime: 60, enabled: true },
        { id: 'm_demo_3', name: 'Dire Whirlwind', bucket: 'global', value: 25, uptime: 100, enabled: true },
      ],
      model: { vulnUptime: 75 },
      candidates: makeCandidates(),
      importDraft: null,
    };
  }

  function makeBlankState() {
    return {
      version: 1, demo: false, buildName: 'New Build', classId: 'barbarian', level: 70, damageType: 'physical',
      notes: '', baseline: E.baseSheetDefaults(), gear: {}, talisman: E.seedTalisman(),
      multipliers: [], model: { vulnUptime: 100 }, candidates: [], importDraft: null,
    };
  }

  function sheetTextFor(state) {
    const d = E.computeDerived(state);
    const t = d.totals, cls = d.class;
    const fmt = v => Math.round(v).toLocaleString('en-US');
    const pct = v => (Math.round(v * 10) / 10).toFixed(1) + '%';
    return [
      'Attack Power ' + fmt(d.dps / 1000),
      'Weapon Damage ' + fmt(t.weaponDps),
      'Armor ' + fmt(d.defense.armor),
      'Life ' + fmt(d.defense.life),
      'Toughness ' + fmt(d.defense.avgEhp),
      cls.primaryLabel + ' ' + fmt(t.mainStat),
      'Critical Strike Chance ' + pct(t.critChance),
      'Critical Strike Damage ' + pct(t.critDamage),
      'Vulnerable Damage ' + pct(t.vulnerableDamage),
      'Overpower Chance ' + pct(t.overpowerChance),
      'Overpower Damage ' + pct(t.overpowerDamage),
      'Attack Speed Bonus ' + pct(t.attackSpeed),
      'All Damage ' + pct(t.allDamage),
      'Physical Damage ' + pct(t.dmgPhysical),
      'Physical Resistance ' + fmt(d.res.physical),
      'Fire Resistance ' + fmt(d.res.fire),
      'Cold Resistance ' + fmt(d.res.cold),
      'Lightning Resistance ' + fmt(d.res.lightning),
      'Poison Resistance ' + fmt(d.res.poison),
      'Shadow Resistance ' + fmt(d.res.shadow),
      'Damage Reduction ' + pct(t.dr),
      'Dodge Chance ' + pct(t.dodge),
      'Cooldown Reduction ' + pct(t.cdr),
      'Resource Cost Reduction ' + pct(t.resourceCostReduction),
      'Lucky Hit Chance ' + pct(t.luckyHit),
    ].join('\n');
  }

  // Generated from the demo build at load time so it round-trips exactly through the sheet parser.
  const SAMPLE_SHEET_TEXT = sheetTextFor(makeDemoState());

  root.D4Demo = {
    makeDemoState, makeBlankState, SAMPLE_GEAR_TEXT, SAMPLE_WEAPON_TEXT, SAMPLE_SHEET_TEXT, sheetTextFor,
  };
})(typeof window !== 'undefined' ? window : globalThis);
