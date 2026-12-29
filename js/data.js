/* Diablo IV Gear & Stats — game reference data (Season 16, patch 3.3.x).
   Talisman set names, categories and bonus text were compiled from d4-forge.com/charms (Dec 2026).
   The "fx" arrays are THIS APP'S approximations for modeling, not in-game formulas. */
window.D4_DATA = {
 "meta": {
  "appName": "Diablo IV Gear & Stats",
  "season": "Season 16",
  "seasonName": "Season of Tyrael's Gambit",
  "patch": "3.3.0 / 3.3.1",
  "level": 70,
  "generated": "2026-12-29"
 },
 "classes": [
  {
   "id": "barbarian",
   "name": "Barbarian",
   "primary": "str",
   "primaryLabel": "Strength",
   "color": "#c26a4a"
  },
  {
   "id": "druid",
   "name": "Druid",
   "primary": "will",
   "primaryLabel": "Willpower",
   "color": "#7e9a55"
  },
  {
   "id": "necromancer",
   "name": "Necromancer",
   "primary": "int",
   "primaryLabel": "Intelligence",
   "color": "#8e7bb5"
  },
  {
   "id": "paladin",
   "name": "Paladin",
   "primary": "str",
   "primaryLabel": "Strength",
   "color": "#d9b25f"
  },
  {
   "id": "rogue",
   "name": "Rogue",
   "primary": "dex",
   "primaryLabel": "Dexterity",
   "color": "#83a7a0"
  },
  {
   "id": "sorcerer",
   "name": "Sorcerer",
   "primary": "int",
   "primaryLabel": "Intelligence",
   "color": "#5f8fd6"
  },
  {
   "id": "spiritborn",
   "name": "Spiritborn",
   "primary": "dex",
   "primaryLabel": "Dexterity",
   "color": "#c58d45"
  },
  {
   "id": "warlock",
   "name": "Warlock",
   "primary": "will",
   "primaryLabel": "Willpower",
   "color": "#a05e86"
  }
 ],
 "slots": [
  {
   "id": "helm",
   "name": "Helm",
   "icon": "◈",
   "types": [
    "Helm",
    "Hood",
    "Mask",
    "Crown",
    "Helmet"
   ]
  },
  {
   "id": "chest",
   "name": "Chest",
   "icon": "⬟",
   "types": [
    "Chest Armor",
    "Chest",
    "Cuirass",
    "Tunic",
    "Mail",
    "Plate"
   ]
  },
  {
   "id": "gloves",
   "name": "Gloves",
   "icon": "✦",
   "types": [
    "Gloves",
    "Gauntlets",
    "Handwraps",
    "Mitts"
   ]
  },
  {
   "id": "pants",
   "name": "Pants",
   "icon": "⬢",
   "types": [
    "Pants",
    "Leggings",
    "Greaves",
    "Breeches"
   ]
  },
  {
   "id": "boots",
   "name": "Boots",
   "icon": "▲",
   "types": [
    "Boots",
    "Treads",
    "Sabatons",
    "Striders"
   ]
  },
  {
   "id": "amulet",
   "name": "Amulet",
   "icon": "◆",
   "types": [
    "Amulet"
   ]
  },
  {
   "id": "ring1",
   "name": "Ring 1",
   "icon": "○",
   "types": [
    "Ring"
   ]
  },
  {
   "id": "ring2",
   "name": "Ring 2",
   "icon": "○",
   "types": [
    "Ring"
   ]
  },
  {
   "id": "mainhand",
   "name": "Main Hand",
   "icon": "⚔",
   "types": [
    "Sword",
    "Axe",
    "Mace",
    "Polearm",
    "Scythe",
    "Dagger",
    "Staff",
    "Wand",
    "Two-Hand",
    "Glaive",
    "Glaives",
    "Quarterstaff",
    "Polearms",
    "Flail"
   ]
  },
  {
   "id": "offhand",
   "name": "Off-Hand",
   "icon": "⛨",
   "types": [
    "Shield",
    "Focus",
    "Catalyst",
    "Totem",
    "Off-Hand",
    "Offhand",
    "Orb",
    "Tome"
   ]
  },
  {
   "id": "ranged",
   "name": "Ranged",
   "icon": "➶",
   "types": [
    "Bow",
    "Crossbow",
    "Longbow"
   ]
  }
 ],
 "damageTypes": [
  {
   "id": "physical",
   "name": "Physical"
  },
  {
   "id": "fire",
   "name": "Fire"
  },
  {
   "id": "cold",
   "name": "Cold"
  },
  {
   "id": "lightning",
   "name": "Lightning"
  },
  {
   "id": "poison",
   "name": "Poison"
  },
  {
   "id": "shadow",
   "name": "Shadow"
  },
  {
   "id": "holy",
   "name": "Holy"
  }
 ],
 "seals": [
  {
   "id": "magic",
   "name": "Magic Seal",
   "slots": 3,
   "note": "3 charm slots. Start here while gearing."
  },
  {
   "id": "rare",
   "name": "Rare Seal",
   "slots": 4,
   "note": "4 charm slots."
  },
  {
   "id": "legendary",
   "name": "Legendary Seal",
   "slots": 5,
   "note": "5 charm slots."
  },
  {
   "id": "ancestral",
   "name": "Ancestral Seal",
   "slots": 6,
   "note": "6 charm slots."
  },
  {
   "id": "mythic",
   "name": "Mythic Seal",
   "slots": 6,
   "note": "6 charm slots and access to Mythic seal modifiers."
  }
 ],
 "talismanSets": [
  {
   "id": "berserker-s-crucible",
   "name": "Berserker's Crucible",
   "class": "Barbarian",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Berserking's damage bonus is increased by +50% and it also grants +20% Cast Speed.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 50,
       "up": 1,
       "note": "Berserking damage bonus"
      },
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 20,
       "up": 1,
       "note": "Berserking cast speed"
      }
     ]
    },
    "3": {
     "text": "Gain 30% Damage Reduction while Berserking.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 1,
       "note": "While Berserking"
      }
     ]
    },
    "5": {
     "text": "You gain stacking bonuses the longer you stay Berserking: 5 seconds - 200% Damage and 30% Fury Cost Reduction. 10 seconds - 10 Fury Per Second and 10% Cooldown Reduction. 20 seconds - Every 5 seconds, trigger a random Shout Skill. 60 seconds - 10% increased damage against Elites.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "After 5s Berserking"
      },
      {
       "k": "stat",
       "stat": "resourceCostReduction",
       "v": 30,
       "up": 1,
       "note": ""
      },
      {
       "k": "stat",
       "stat": "cdr",
       "v": 10,
       "up": 1,
       "note": ""
      }
     ]
    }
   }
  },
  {
   "id": "bul-kathos-pride",
   "name": "Bul-Kathos' Pride",
   "class": "Barbarian",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Ancient Skills cost 50% reduced Fury, gain 50% increased Cooldown Reduction, and deal 50% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 50,
       "up": 0.7,
       "note": "Ancient skills"
      },
      {
       "k": "stat",
       "stat": "cdr",
       "v": 50,
       "up": 0.7,
       "note": "Ancient cooldowns"
      },
      {
       "k": "stat",
       "stat": "resourceCostReduction",
       "v": 50,
       "up": 0.7,
       "note": "Ancient Fury cost"
      }
     ]
    },
    "3": {
     "text": "Summoning an Ancient grants 5% Damage Reduction for 10 seconds, up to 30%.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.6,
       "note": "Up to 30% from Ancients; adjust uptime"
      }
     ]
    },
    "5": {
     "text": "When Summoning an Ancient, Summon 1 additional Ancient. Ancient Skills deal 200% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 0.7,
       "note": "Ancient skill damage"
      }
     ]
    }
   }
  },
  {
   "id": "sescheron-s-fury",
   "name": "Sescheron's Fury",
   "class": "Barbarian",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "While at or above 100 Fury, you become Colossal, losing 25% Cast Speed but gaining 20% Character and Skill Size and 80% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 80,
       "up": 1,
       "note": "Colossal damage while at 100+ Fury"
      },
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": -25,
       "up": 1,
       "note": "Colossal cast-speed penalty"
      }
     ]
    },
    "3": {
     "text": "You gain an additional 10 Fury when hit and +40% Maximum Life.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 40,
       "up": 1,
       "note": "Maximum Life"
      }
     ]
    },
    "5": {
     "text": "Your Maximum Fury is increased by 50. Colossal further increases Skill size to 50%, and damage to 500%.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 420,
       "up": 1,
       "note": "Colossal bonus rises from 80% to 500% total (+420 here)"
      }
     ]
    }
   }
  },
  {
   "id": "arms-of-arreat",
   "name": "Arms of Arreat",
   "class": "Barbarian",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Casting Skills that swapped weapons deal 100% increased damage and reduce your Weapon Mastery Cooldowns by 5 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 100,
       "up": 1,
       "note": "Weapon-swap skills"
      }
     ]
    },
    "3": {
     "text": "Swapping weapons grants 2 Resolve and a Barrier for 10% of your Maximum Life, up to 100%, for 6 seconds.",
     "fx": []
    },
    "5": {
     "text": "Swapping weapons grants 50% increased damage for 6 seconds, stacking up to 150%, and also triggers an equipped Non-Ultimate Weapon Mastery Skill.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 150,
       "up": 1,
       "note": "At maximum stacks"
      }
     ]
    }
   }
  },
  {
   "id": "bloodletter-s-flow",
   "name": "Bloodletter's Flow",
   "class": "Barbarian",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Bleeding effects last 80% longer and make enemies Vulnerable.",
     "fx": []
    },
    "3": {
     "text": "Gain 30% Maximum Life and 500 Life on Hit.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 30,
       "up": 1,
       "note": ""
      }
     ]
    },
    "5": {
     "text": "Casting a skill that applies Bleeding to enemies has 10% chance to Rupture them for 200% increased damage. Enemies take 200% increased Bleeding damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Bleeding damage"
      }
     ]
    }
   }
  },
  {
   "id": "nafain-s-bestiary",
   "name": "Nafain's Bestiary",
   "class": "Druid",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Summon a Bear Companion that attacks enemies for 1 damage and may cast Battle Roar increasing the damage of all Companions by 90% for 10 seconds. (5 second cooldown)",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 90,
       "up": 0.7,
       "note": "Companion damage during Battle Roar"
      }
     ]
    },
    "3": {
     "text": "30% of the damage you take is split between you and your Bear Companion. When you or your Bear Companion becomes Injured, your Bear Companion casts Debilitating Roar on enemies and fully heals.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 1,
       "note": "Damage split with Bear companion (effective)"
      }
     ]
    },
    "5": {
     "text": "Gain 1 additional Bear and all other Companions of each type. Gain 250% increased Companion damage and all Companion Upgrades for free.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 1,
       "note": "Companion damage"
      }
     ]
    }
   }
  },
  {
   "id": "might-of-the-den-mother",
   "name": "Might of the Den Mother",
   "class": "Druid",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Dealing damage in Werebear form grants 1 stack of Stoicism, (2 while Berserking) which increases your damage by 4%. Stacks up to 20 times and you lose a stack when taking direct damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 80,
       "up": 0.7,
       "note": "4% per Stoicism stack; modeled at 14 avg of 20 max"
      }
     ]
    },
    "3": {
     "text": "Increases your Damage Reduction while in Werebear form by 25% and an additional +10% while Berserking{/u].",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 25,
       "up": 1,
       "note": "Werebear form"
      },
      {
       "k": "stat",
       "stat": "dr",
       "v": 10,
       "up": 0.5,
       "note": "Berserking while in Werebear form"
      }
     ]
    },
    "5": {
     "text": "At 20 stacks of Stoicism, you explode in a feral Rampage until you fall below 15 stacks. While Rampaging, you grow larger allowing your Werebear Skills to deal 225% bonus damage. In addition, Rampaging allows you to move Unhindered through enemies Knocking them Down.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 225,
       "up": 0.8,
       "note": "Rampage Werebear skill damage"
      }
     ]
    }
   }
  },
  {
   "id": "rush-of-the-red-wolf-moon",
   "name": "Rush of the Red Wolf Moon",
   "class": "Druid",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "While in Werewolf form, you periodically smell dread in enemies, marking them. Your Werewolf Skills deal 60% bonus damage. Attacking a marked enemy grants you 1 seconds of Blood Hunt, increasing your Movement Speed and Attack Speed by 20%. Killing a marked enemy instead grants 2 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Werewolf skills"
      },
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 20,
       "up": 0.6,
       "note": "Blood Hunt uptime"
      }
     ]
    },
    "3": {
     "text": "Gain 20% Damage Reduction while in Werewolf form. You heal for 70% of any damage taken over 3 seconds.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 20,
       "up": 1,
       "note": "Werewolf form"
      }
     ]
    },
    "5": {
     "text": "When Blood Hunt exceeds 20 seconds, you explode in a Feral Rage for 10 seconds, increasing your Movement Speed and Cast Speed by 25% and allowing all of your Werewolf Skills to dash you towards your target and dealing 250% bonus damage. Killing enemies extends the duration of Feral Rage by 1 second.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 0.5,
       "note": "Feral Rage werewolf damage"
      },
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 25,
       "up": 0.4,
       "note": "Feral Rage cast speed"
      }
     ]
    }
   }
  },
  {
   "id": "song-of-the-old-mountain",
   "name": "Song of the Old Mountain",
   "class": "Druid",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Earth Skills Fossilize enemies, reducing their movement speed by 15% and increasing the damage they take from you by 20% for 4 seconds. Enemies become Fossilized at 3 stacks, Petrifying them for 5 seconds. Petrified enemies are Stunned and take 100% bonus Critical Strike Damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 20,
       "up": 1,
       "note": "Damage to Fossilized enemies"
      },
      {
       "k": "stat",
       "stat": "critDamage",
       "v": 100,
       "up": 0.5,
       "note": "+100% vs Petrified targets; adjust for uptime"
      }
     ]
    },
    "3": {
     "text": "Fossilizing enemies grants 30% Damage Reduction for 15 seconds.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "After Fossilizing an enemy"
      }
     ]
    },
    "5": {
     "text": "Petrified enemies absorb your damage dealt and will explode for 300% of the amount absorbed when Petrify expires or if the absorbed damage exceeds the target's remaining Life.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 300,
       "up": 0.6,
       "note": "Petrify explosion (periodic)"
      }
     ]
    }
   }
  },
  {
   "id": "storm-shepherd-s-call",
   "name": "Storm Shepherd's Call",
   "class": "Druid",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Storm Skills deal 60% increased damage and have a 20% chance to Double Cast and a 5% chance to Triple Cast.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Storm skills"
      },
      {
       "k": "mult",
       "bucket": "global",
       "v": 30,
       "up": 1,
       "note": "Extra-cast EV: 20% double + 5% triple"
      }
     ]
    },
    "3": {
     "text": "Gain Cyclone Armor for free. Cyclone Armor grants 30% Damage Reduction and triggers when Close enemies damage you. This effect can only happen once every 10 seconds, affected by Cooldown Reduction.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.5,
       "note": "Cyclone Armor uptime (10s cooldown)"
      }
     ]
    },
    "5": {
     "text": "Your Storm Skills deal 2.5% increased damage per Spirit when cast, up to 500%",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 500,
       "up": 0.8,
       "note": "2.5% per Spirit up to 500%; modeled at 80% of cap"
      }
     ]
    }
   }
  },
  {
   "id": "peace-of-the-black-shroud",
   "name": "Peace of the Black Shroud",
   "class": "Necromancer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Darkness Skills deal 90% of their damage as additional Corrupting or Frostbite damage over 10 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 90,
       "up": 1,
       "note": "Additional DoT portion; full value assumes the target lives 10s"
      }
     ]
    },
    "3": {
     "text": "You gain 30% Damage Reduction for 5 seconds whenever you deal damage over time to an enemy.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "After applying a DoT"
      }
     ]
    },
    "5": {
     "text": "You deal 200% increased Shadow and Cold damage. Enemies who are Corrupted or Frostbitten for more than their remaining life are permanently Vulnerable, Weakened, Slowed by 85%, take 50% increased damage from you, and are Feared every 5 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Shadow & Cold damage"
      },
      {
       "k": "mult",
       "bucket": "global",
       "v": 50,
       "up": 1,
       "note": "Debuffed enemies take 50% increased damage"
      }
     ]
    }
   }
  },
  {
   "id": "radament-s-desecration",
   "name": "Radament's Desecration",
   "class": "Necromancer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Forming or consuming a Corpse reduces the Essence costs and Cooldowns of your Profane and Macabre Skills by 25% and increases their damage by 70% for 6 seconds. Casting a base Ultimate Skill forms 10 Corpses over its duration.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 70,
       "up": 1,
       "note": "Profane & Macabre skills"
      },
      {
       "k": "stat",
       "stat": "cdr",
       "v": 25,
       "up": 1,
       "note": "Cooldowns reduced 25% (approximated as CDR)"
      },
      {
       "k": "stat",
       "stat": "resourceCostReduction",
       "v": 25,
       "up": 1,
       "note": ""
      }
     ]
    },
    "3": {
     "text": "When you form or consume a Corpse you gain 30% Damage Reduction for 6 seconds. Enemies Close to your Corpses are inflicted with Decrepify and Iron Maiden.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "After forming or consuming a Corpse"
      }
     ]
    },
    "5": {
     "text": "Your Profane and Macabre Skills deal 250% increased damage. Your Ultimate Skills are also Profane or Macabre Skills.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 1,
       "note": "Profane & Macabre skills"
      }
     ]
    }
   }
  },
  {
   "id": "rathma-s-waking-touch",
   "name": "Rathma's Waking Touch",
   "class": "Necromancer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Gain 60% increased Summoning damage. Each time your Minions deal direct damage, reduce the Cooldown of Army of the Dead by 0.25 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Summoning damage"
      }
     ]
    },
    "3": {
     "text": "35% of the damage you take is redirected to your Minions.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 35,
       "up": 1,
       "note": "Damage redirected to Minions (effective)"
      }
     ]
    },
    "5": {
     "text": "Gain 200% Summoning damage. While Army of the Dead is active, your Minions are larger, have 100% increased Life, and gain +25% Attack Speed.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Summoning damage"
      }
     ]
    }
   }
  },
  {
   "id": "art-of-the-bone-weaver",
   "name": "Art of the Bone Weaver",
   "class": "Necromancer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "After spending 100 Essence on Bone Skills you gain Quintessence for 15 seconds. Quintessence increases your Critical Strike Chance by +10% and your Critical Strike Damage by 50%.",
     "fx": [
      {
       "k": "stat",
       "stat": "critChance",
       "v": 10,
       "up": 0.8,
       "note": "Quintessence uptime"
      },
      {
       "k": "stat",
       "stat": "critDamage",
       "v": 50,
       "up": 0.8,
       "note": "Quintessence uptime"
      }
     ]
    },
    "3": {
     "text": "Quintessence also grants 30% Damage Reduction.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "Quintessence uptime"
      }
     ]
    },
    "5": {
     "text": "Whenever you gain Quintessence you spray out 12 piercing bone shards in all directions, dealing 5 damage each, generating 3 Essence per enemy hit, and causing enemies hit to take 200% increased damage from your Bone Skills.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 0.8,
       "note": "Bone skills vs enemies hit by shards"
      }
     ]
    }
   }
  },
  {
   "id": "word-of-the-blood-binder",
   "name": "Word of the Blood Binder",
   "class": "Necromancer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Blood Skills Fortify you for 5% of your Maximum Life on cast and deal 60% increased damage while Fortify is actively healing you.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 0.7,
       "note": "Blood skills while Fortify is healing"
      }
     ]
    },
    "3": {
     "text": "Every percentage of Fortified Life you gain also increases your Maximum Life by an equal percentage for 20 seconds, up to 50%.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 50,
       "up": 0.5,
       "note": "Fortified Life buff; up to +50%"
      }
     ]
    },
    "5": {
     "text": "Your Basic, Core, and Ultimate Blood Skills drain 3% of your Maximum Life on Cast to trigger twice. Your Blood Skills deal 100% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 100,
       "up": 1,
       "note": "Blood skill damage (double cast not separately modeled)"
      }
     ]
    }
   }
  },
  {
   "id": "nilfur-s-narrow-eye",
   "name": "Nilfur's Narrow Eye",
   "class": "Rogue",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "When you Cast a Marksman Basic Skill, you gain a stack of Vengeance, which grants +3% increased Movement Speed and 15% increased damage for your Marksman Skills. Vengeance stacks up to 5 times and loses 1 stack every 8 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 75,
       "up": 0.8,
       "note": "Marksman damage at up to 5 Vengeance stacks"
      }
     ]
    },
    "3": {
     "text": "While you have Vengeance, you gain 1 Dark Shroud shadow every 2 seconds, 30% Damage Reduction whenever you have at least 1 shadow, and Knockback Close enemies when you lose a shadow.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "While at least 1 Dark Shroud shadow is active"
      }
     ]
    },
    "5": {
     "text": "While you have Vengeance, your Marksman Skills deal 200% increased damage and you trigger the last Marksman Basic Skill you used 3 times whenever you Cast a Marksman Skill at a targeted enemy.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 0.8,
       "note": "Marksman skills while Vengeance is active"
      }
     ]
    }
   }
  },
  {
   "id": "legacy-of-the-sightless",
   "name": "Legacy of the Sightless",
   "class": "Rogue",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Entering Stealth reduces any of your Ultimate Skills' active Cooldowns by 6 seconds and breaking Stealth grants 60% increased damage for 6 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 0.6,
       "note": "After breaking Stealth (6s)"
      }
     ]
    },
    "3": {
     "text": "Using an Ultimate Skill resets Concealment's Cooldown. Concealment gains all Upgrades for free and also grants 60% Damage Reduction while active and then 30% for 6 seconds after.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 60,
       "up": 0.4,
       "note": "While Concealment is active"
      },
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.5,
       "note": "For 6s after Concealment"
      }
     ]
    },
    "5": {
     "text": "Gain a permanent Shadow Clone, which can now also Cast Death Trap and Rain of Arrows. Breaking Stealth now grants an additional 250% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 0.6,
       "note": "Breaking Stealth bonus window"
      }
     ]
    }
   }
  },
  {
   "id": "applied-alchemy",
   "name": "Applied Alchemy",
   "class": "Rogue",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Grenade and Trap Skills deal 60% increased damage. Casting a Grenade or Trap Skill reduces the active Cooldown of your Grenade and Trap Skills by 1 second.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Grenade & Trap skills"
      }
     ]
    },
    "3": {
     "text": "Gain 5% Damage Reduction for every Grenade or Trap Skill Casted within the last 12 seconds, up to 30%.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "Casts within the last 12s (up to 30%)"
      }
     ]
    },
    "5": {
     "text": "Casting a Grenade or Trap Skill triggers a cluster of exploding Stun Grenades that deal 2 total Physical damage and Stun enemies for 1.00 second. Enemies hit by Stun Grenades take 250% increased damage from your Grenade and Trap Skills for 6 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 0.8,
       "note": "Grenade & Trap damage to stunned enemies"
      }
     ]
    }
   }
  },
  {
   "id": "spellbound-steel",
   "name": "Spellbound Steel",
   "class": "Rogue",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Lucky Hit: Imbued Skills have up to a 50% chance to activate Inner Sight. While Inner Sight is active, Imbueable Skills are Shadow Imbued by default. Imbued Skills deal 60% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Imbued skills"
      },
      {
       "k": "stat",
       "stat": "luckyHit",
       "v": 50,
       "up": 0.6,
       "note": "While Inner Sight is active"
      }
     ]
    },
    "3": {
     "text": "Your Maximum Life is increased by +40% and you heal for 10% of your Maximum Life every 1 second.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 40,
       "up": 1,
       "note": ""
      }
     ]
    },
    "5": {
     "text": "Your Imbuements gain all Upgrades for free, their potency is increased by 200%, and grant +50% Lucky Hit Chance while active. While Inner Sight is active, your Imbueable Skills apply all Imbuements.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Imbuement potency"
      },
      {
       "k": "stat",
       "stat": "luckyHit",
       "v": 50,
       "up": 0.7,
       "note": "While an Imbuement is active"
      }
     ]
    }
   }
  },
  {
   "id": "way-of-the-blurring-blade",
   "name": "Way of the Blurring Blade",
   "class": "Rogue",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Cutthroat Skills deal 60% increased damage. Stabbing an enemy in the back with a Cutthroat Skill deals 10% increased Critical Strike Damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Cutthroat skills"
      },
      {
       "k": "stat",
       "stat": "critDamage",
       "v": 10,
       "up": 1,
       "note": "Backstab Critical Strike Damage"
      }
     ]
    },
    "3": {
     "text": "Casting an Agility Skill grants you 30% Damage Reduction for 8 seconds and Slows Nearby enemy Small Missiles by 80% for 4 seconds.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "After casting an Agility skill (8s)"
      }
     ]
    },
    "5": {
     "text": "After stabbing an enemy in the back or Critically Striking an enemy, your senses heighten, allowing all your Cutthroat hits to count as backstabs and granting 40% increased Cast Speed and 250% increased damage for 4 seconds. Cutthroat Skill backstabs have a 10% chance to make your next Agility Skill free to Cast, up to a maximum of 3.",
     "fx": [
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 40,
       "up": 1,
       "note": "Cast speed window (4s)"
      },
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 0.8,
       "note": "Cutthroat damage window (4s)"
      }
     ]
    }
   }
  },
  {
   "id": "breath-of-the-frozen-sea",
   "name": "Breath of the Frozen Sea",
   "class": "Sorcerer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Frost Skills deal 70% of their direct damage as bonus Frostbite over 12 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 70,
       "up": 1,
       "note": "Frost direct damage added as Frostbite DoT"
      }
     ]
    },
    "3": {
     "text": "You cannot be Chilled or Frozen. Your Maximum Life and Barrier generation is increased by 30%.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 30,
       "up": 1,
       "note": "Maximum Life (Barrier generation not modeled)"
      }
     ]
    },
    "5": {
     "text": "Frost Skill damage is increased by 200% and Mana Costs are reduced by 30%. Attempting to Freeze enemies consumes all Frostbite on them, dealing its remaining damage instantly.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Frost skill damage"
      },
      {
       "k": "stat",
       "stat": "resourceCostReduction",
       "v": 30,
       "up": 1,
       "note": ""
      }
     ]
    }
   }
  },
  {
   "id": "cain-s-wild-lightning",
   "name": "Cain's Wild Lightning",
   "class": "Sorcerer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Shock Skills gain Wild Strikes, increasing their damage by a random amount between 1% and 125%.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 63,
       "up": 1,
       "note": "Average Wild Strikes roll across 1–125%"
      }
     ]
    },
    "3": {
     "text": "When Wild Strikes grants its maximum damage bonus, trigger a Lightning Bolt that repeats the damage and Stuns enemies for 1 second.",
     "fx": []
    },
    "5": {
     "text": "Wild Strike's maximum damage bonus is increased to 750%, and now rolls its bonus an additional time, using the higher result. If it rolls maximum, trigger 2 Lightning Bolts.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 437,
       "up": 1,
       "note": "Replaces 2pc: two rolls of 1–750% (take higher) EV ≈ 500% total"
      }
     ]
    }
   }
  },
  {
   "id": "tal-rasha-s-threefold-way",
   "name": "Tal Rasha's Threefold Way",
   "class": "Sorcerer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Once per Cast, damaging enemies draws on Tal Rasha's power, triggering a Mastery Skill, each element has a 6 second Cooldown: Frost Skills trigger Blizzard, Pyromancy Skills trigger Meteor, Shock Skills trigger Ball Lightning",
     "fx": []
    },
    "3": {
     "text": "Casts and damage grant 30% All Resistances per element for 12 seconds.",
     "fx": []
    },
    "5": {
     "text": "Tal Rasha's power now unleashes all Mastery Skills and grants a different element 100% increased damage for 12 seconds, stacking up to 2 times.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 0.8,
       "note": "Two stacks of +100% elemental damage (12s)"
      }
     ]
    }
   }
  },
  {
   "id": "tiraj-s-uncanny-insight",
   "name": "Tiraj's Uncanny Insight",
   "class": "Sorcerer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Conjuration Skills deal 60% increased damage, gain all Upgrades for free, and Weaken enemies for 3 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 1,
       "note": "Conjuration skills"
      }
     ]
    },
    "3": {
     "text": "Casting Conjurations grants you +5% Damage Reduction for 5 seconds, to a max of +30%. Casts stack but do not refresh duration.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.8,
       "note": "Up to 30% from Conjuration casts"
      }
     ]
    },
    "5": {
     "text": "Gain the Enchantment effect of each equipped Conjuration Skill and they deal 200% increased damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Conjuration skills"
      }
     ]
    }
   }
  },
  {
   "id": "habacalva-s-cauldron",
   "name": "Habacalva's Cauldron",
   "class": "Sorcerer",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Casting a Pyromancy Skill generates Heat, increasing your Pyromancy damage by 7%, stacking up to 15 times. Lose 2 Heat every second if you have not gained any in the last 3 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 105,
       "up": 0.8,
       "note": "15 Heat × 7% Pyromancy damage"
      }
     ]
    },
    "3": {
     "text": "Heat now grants 100 Life on Hit and 2% Damage Reduction while Healthy.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 2,
       "up": 1,
       "note": "While Healthy at Heat"
      }
     ]
    },
    "5": {
     "text": "You Overheat at maximum Heat, granting you 50 Mana Regeneration and making your Pyromancy Skills deal 200% increased damage, and have a 20% chance to inflict area damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 0.8,
       "note": "Pyromancy skills while Overheated"
      }
     ]
    }
   }
  },
  {
   "id": "bliss-of-the-multitude",
   "name": "Bliss of the Multitude",
   "class": "Spiritborn",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "While you have an Ultimate Skill active, your Skills gain that Ultimate's Spirit type. Your Skills deal 15% increased damage per Spirit type they have.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 60,
       "up": 0.7,
       "note": "15% × 4 Spirit types while an Ultimate is active"
      }
     ]
    },
    "3": {
     "text": "Casting a Skill grants you 70% Resistance to its Spirit's primary damage type and gain the Passive effect of that Spirit's Incarnate Skill for 10 seconds.",
     "fx": []
    },
    "5": {
     "text": "Casting a Skill has a 5% chance to invoke the Ultimate Spirit of that Skill's type and increase your damage from that Spirit by 40% for 10 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 40,
       "up": 0.7,
       "note": "Spirit damage bonus (10s)"
      }
     ]
    }
   }
  },
  {
   "id": "rezoka-s-rage",
   "name": "Rezoka's Rage",
   "class": "Spiritborn",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Dealing direct damage to enemies 65 times grants Prowess for 5 seconds, stacking up to 5 times, but does not refresh at 5 stacks. Jaguar Skills gain +5% Cast Speed and 10% Critical Strike Damage per stack.",
     "fx": [
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 25,
       "up": 0.8,
       "note": "5 Prowess stacks: +5% Cast Speed each"
      },
      {
       "k": "stat",
       "stat": "critDamage",
       "v": 50,
       "up": 0.8,
       "note": "5 Prowess stacks: +10% each"
      }
     ]
    },
    "3": {
     "text": "Gain 5% Dodge Chance and 5% Damage Reduction per stack of Prowess.",
     "fx": [
      {
       "k": "stat",
       "stat": "dodge",
       "v": 25,
       "up": 0.8,
       "note": "5% per Prowess stack"
      },
      {
       "k": "stat",
       "stat": "dr",
       "v": 25,
       "up": 0.8,
       "note": "5% per Prowess stack"
      }
     ]
    },
    "5": {
     "text": "Prowess now lasts 8 seconds, can be refreshed, and its bonuses are increased by 25%. While you have 5 stacks of Prowess, your Ferocity is overfilled by 2 and your Jaguar Skills deal 25% increased damage per Ferocity you have.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 125,
       "up": 0.8,
       "note": "Jaguar damage at 5 Ferocity (up to 7 with overfill)"
      }
     ]
    }
   }
  },
  {
   "id": "balazan-s-bite",
   "name": "Balazan's Bite",
   "class": "Spiritborn",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Your Poisoning effects last 80% longer and Weaken enemies.",
     "fx": []
    },
    "3": {
     "text": "Gain +40% Maximum Life. Dealing Poisoning damage has a 10% chance to Heal you for 5% of your Maximum Life.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 40,
       "up": 1,
       "note": ""
      }
     ]
    },
    "5": {
     "text": "Every 6 seconds, a Non-Boss enemy who you Poisoned for more than their remaining Life is killed instantly and unleashes Scourge. Scourge increases your Poison damage by 250% for 10 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 250,
       "up": 0.8,
       "note": "Poison damage after Scourge (10s)"
      }
     ]
    }
   }
  },
  {
   "id": "wumba-s-embrace",
   "name": "Wumba's Embrace",
   "class": "Spiritborn",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Gain 10,000 Thorns. Gain 60% increased Thorns. Blocking an attack has a 20% chance to pulse your Thorns around you. This damage counts as a Gorilla Skill.",
     "fx": []
    },
    "3": {
     "text": "Gain 30% Block Chance and 25% Damage Reduction.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 25,
       "up": 1,
       "note": "(Block chance not separately modeled)"
      }
     ]
    },
    "5": {
     "text": "Your Gorilla Skills deal 150% increased damage. Gain the Gorilla Primary Spirit Hall bonus for free with +250% potency.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 150,
       "up": 1,
       "note": "Gorilla skills"
      }
     ]
    }
   }
  },
  {
   "id": "kwatli-s-grace",
   "name": "Kwatli's Grace",
   "class": "Spiritborn",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Moving 15 meters increases your Eagle Skill damage by 50% for 8 seconds and reduces your Eagle Skills' active Cooldowns by 2 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 50,
       "up": 1,
       "note": "Eagle skills for 8s after moving 15m"
      }
     ]
    },
    "3": {
     "text": "Gain 30% Damage Reduction while moving and for 1.5 seconds after.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 1,
       "note": "While moving and for 1.5s after"
      }
     ]
    },
    "5": {
     "text": "Gain 35% Movement Speed. Your Eagle Skills deal 225% increased damage while moving and for 1.5 seconds after.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 225,
       "up": 1,
       "note": "Eagle skills while moving"
      }
     ]
    }
   }
  },
  {
   "id": "light-s-epiphany",
   "name": "Light's Epiphany",
   "class": "Paladin",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Disciple Skills reduce the Cooldown of Arbiter of Justice by 0.1 seconds when they deal damage, or by 0.5 seconds if they have a Cooldown.",
     "fx": []
    },
    "3": {
     "text": "While in Arbiter, gain 45% increased Maximum Life and 10% increased Movement Speed",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 45,
       "up": 0.7,
       "note": "While in Arbiter (uptime is build-dependent)"
      }
     ]
    },
    "5": {
     "text": "When you Cast Arbiter of Justice, unleash all Ultimates, triggering Heaven's Fury and Fortress and replacing Arbiter of Justice with Zenith for 10 seconds. Gain 500% increased damage with Disciple Skills for the duration of Arbiter of Justice. All Ultimates are also Disciple Skills.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 500,
       "up": 0.6,
       "note": "Disciple skills during Arbiter"
      }
     ]
    }
   }
  },
  {
   "id": "heaven-s-radiant-fire",
   "name": "Heaven's Radiant Fire",
   "class": "Paladin",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Judgement now spreads to targets that don't have it and Judging enemies grants Judgement Day, increasing your damage by 12.5% for 10 seconds, up to 5 times.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 62.5,
       "up": 0.8,
       "note": "5 stacks × 12.5% Judgement Day"
      }
     ]
    },
    "3": {
     "text": "You gain 30% Damage Reduction and Heal for 2.5% of your Maximum Life every second while affected by Judgement Day.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 1,
       "note": "While affected by Judgement Day"
      }
     ]
    },
    "5": {
     "text": "Judgement Day's damage bonus is increased to 25% and its maximum number of stacks is increased to 20. Judging a Boss grants 5 stacks of Judgement Day.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 125,
       "up": 0.8,
       "note": "10 stacks × 25% Judgement Day"
      }
     ]
    }
   }
  },
  {
   "id": "cathan-s-iron-conviction",
   "name": "Cathan's Iron Conviction",
   "class": "Paladin",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Gain 40% Aura Potency.",
     "fx": []
    },
    "3": {
     "text": "You gain 30% Damage Reduction. Your Auras Skills gain all of their Variants and Upgrades. Your Auras Skills actives no longer take Faith to Cast.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 1,
       "note": ""
      }
     ]
    },
    "5": {
     "text": "You deal 80% increased damage. Gain Conviction Aura, increasing the damage Nearby enemies take from all sources by 0.5% per Skill Rank you have in all your Aura Skills.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 80,
       "up": 1,
       "note": "Damage bonus (Conviction Aura is not separately modeled)"
      }
     ]
    }
   }
  },
  {
   "id": "cathan-s-dauntless-faith",
   "name": "Cathan's Dauntless Faith",
   "class": "Paladin",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Casting Zealot Skills grants Do or Die on hit, increasing your Critical Strike damage by 3.0% and Cast Speed by +0.4% for 2 seconds, stacking up to 25 times.",
     "fx": [
      {
       "k": "stat",
       "stat": "critDamage",
       "v": 75,
       "up": 0.8,
       "note": "25 stacks × 3% Critical Strike Damage"
      },
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 10,
       "up": 0.8,
       "note": "25 stacks × 0.4% Cast Speed"
      }
     ]
    },
    "3": {
     "text": "Do or Die automatically triggers Rally every 6 seconds while at maximum stacks. Rally additionally grants 30% increased Damage Reduction.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 0.7,
       "note": "Rally uptime"
      }
     ]
    },
    "5": {
     "text": "Zealot Skills deal 200% increased damage. Every 5 Stacks of Do or Die stores a Zealot Afterimage. Moving periodically spawns your stored Afterimages.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Zealot skills"
      }
     ]
    }
   }
  },
  {
   "id": "cathan-s-righteous-will",
   "name": "Cathan's Righteous Will",
   "class": "Paladin",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Enemies cower before you, becoming Feared and Immobilized for 0.5 seconds when they first see you or when you Block them.",
     "fx": []
    },
    "3": {
     "text": "You reflect Stun and Knockback effects. Your Minimum Resolve is increased by 2 and Maximum Resolve is increased by 2 and you gain +10% Damage Reduction for each Minimum Resolve you have.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 20,
       "up": 1,
       "note": "Assumes 2 Minimum Resolve from this bonus × 10% DR"
      }
     ]
    },
    "5": {
     "text": "When you try to Crowd Control a worthy enemy, one that can't be Crowd Controlled, you rise to the occasion gaining 500% increased damage for 20 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 500,
       "up": 0.7,
       "note": "After CC-trigger window (20s)"
      }
     ]
    }
   }
  },
  {
   "id": "fulcrum-of-mefis",
   "name": "Fulcrum of Mefis",
   "class": "Warlock",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Gain Sadism for 20 seconds as your demons take damage or die, increasing the damage your demons take by 2% per stack. You deal up to 200% more damage to enemies based on how much damage they have done to your demons.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 0.5,
       "note": "Up to 200% based on damage your demons took; 50% average assumed"
      }
     ]
    },
    "3": {
     "text": "Sadism sends 2% of the damage you take to each of your demons. Sadism additionally increases enemy aggression towards your demons.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 10,
       "up": 1,
       "note": "2% damage redirected per demon (assumes 5)"
      }
     ]
    },
    "5": {
     "text": "Sadism increases your Demonology Skill damage by 2% per stack. Killing enemies while at max Sadism has a 25% chance to twist them into one of your equipped Lesser Demon Summons.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 40,
       "up": 0.5,
       "note": "Demonology damage from max-ish Sadism stacks (adjust)"
      }
     ]
    }
   }
  },
  {
   "id": "flesh-of-abaddon",
   "name": "Flesh of Abaddon",
   "class": "Warlock",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "While in Demonform quickly gain Infernal Hunger stacks, each increasing the damage you take by 0.5%. Killing enemies and Demons or hitting Elites converts Infernal Hunger stacks into Demonic Strength, each granting 2% increased Damage for 20 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 40,
       "up": 0.7,
       "note": "2% per Demonic Strength stack (assumes 20)"
      }
     ]
    },
    "3": {
     "text": "Demonform increases your Maximum Life by 20%, each stack of Demonic Strength grants 0.55% additional Maximum Life.",
     "fx": [
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 20,
       "up": 0.8,
       "note": "Demonform"
      },
      {
       "k": "stat",
       "stat": "lifePct",
       "v": 11,
       "up": 0.5,
       "note": "0.55% per Demonic Strength stack (assumes 20)"
      }
     ]
    },
    "5": {
     "text": "Demonic Strength's bonuses are increased by 150% and now persist after you leave Demonform. While you have Volatility, your Hellfire Skill damage is increased by 66% and you gain Infernal Hunger twice as fast.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 150,
       "up": 1,
       "note": "Demonic Strength bonuses increased 150%"
      },
      {
       "k": "mult",
       "bucket": "global",
       "v": 66,
       "up": 0.6,
       "note": "Hellfire damage while Volatile"
      }
     ]
    }
   }
  },
  {
   "id": "rite-of-the-nameless",
   "name": "Rite of the Nameless",
   "class": "Warlock",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Casting a Sigil Skill begins a Ritual for 60 seconds that grants 100% damage which intensifies up to 200% as the Ritual nears its end. Completing Sigils progresses the Ritual by 6 seconds and when the timer ends your next Sigil Skill unleashes the Power Within, making your Occult Skills free to cast for 6 seconds.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 150,
       "up": 1,
       "note": "Average of 100–200% Ritual damage"
      }
     ]
    },
    "3": {
     "text": "The Ritual grants 20% Damage Reduction that intensifies with the Ritual up to 40%.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 30,
       "up": 1,
       "note": "Average of 20–40% Ritual DR"
      }
     ]
    },
    "5": {
     "text": "Casting a Sigil Skill now creates all Base Sigil Skills at once. You deal 200% increased damage to enemies in Base Sigil Skills, doubled while the Power Within is unleashed.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "Damage to enemies in Base Sigils"
      }
     ]
    }
   }
  },
  {
   "id": "shadow-of-harash",
   "name": "Shadow of Harash",
   "class": "Warlock",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Enemies within Shadowform areas are Dominated for up to 7.0 seconds, preventing them from acting and causing them to move where you target with Recast Skills.",
     "fx": []
    },
    "3": {
     "text": "Shadowform reduces damage taken by 25% and leaves Sigil of Subversion shadow trails behind you while moving.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 25,
       "up": 0.8,
       "note": "While in Shadowform"
      }
     ]
    },
    "5": {
     "text": "Your Abyss Skill damage is increased by 350% while you have Shadowform but each cast consumes 1 stack. Dominated enemies and Staggered Bosses take an additional 100% damage.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 350,
       "up": 0.8,
       "note": "Abyss damage while in Shadowform"
      },
      {
       "k": "mult",
       "bucket": "global",
       "v": 100,
       "up": 0.5,
       "note": "Dominated / Staggered enemies take +100%"
      }
     ]
    }
   }
  },
  {
   "id": "chains-of-horazon",
   "name": "Chains of Horazon",
   "class": "Warlock",
   "category": "5-piece set",
   "bonuses": {
    "2": {
     "text": "Gain a bonus per active Soul Shard demon: Ae'grom: 10% increased Damage per active Greater Demon Summon, Abodian: +25% increased Movement Speed and Attack Speed, Laalish: Attacks Execute enemies, Valloch: 50% increased Dominance Generation",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 30,
       "up": 1,
       "note": "Ae'grom: 10% per Greater Demon (assumes 3)"
      },
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 25,
       "up": 1,
       "note": "Abodian active"
      }
     ]
    },
    "3": {
     "text": "Gain 8.5% Damage Reduction for each active Soul Shard demon.",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 34,
       "up": 1,
       "note": "8.5% per active Soul Shard demon (assumes 4)"
      }
     ]
    },
    "5": {
     "text": "Gain all Soul Shard demons and deal 200% increased Damage for 20 seconds after casting a Soul Shard Skill. All Soul Shard Skill costs are reduced by 35%.",
     "fx": [
      {
       "k": "mult",
       "bucket": "global",
       "v": 200,
       "up": 1,
       "note": "For 20s after casting a Soul Shard skill"
      }
     ]
    }
   }
  },
  {
   "id": "survival",
   "name": "Survival",
   "class": "All Classes",
   "category": "3-piece set",
   "bonuses": {
    "2": {
     "text": "Armor +1,000, All Resistances +100",
     "fx": [
      {
       "k": "stat",
       "stat": "armor",
       "v": 1000,
       "up": 1,
       "note": ""
      },
      {
       "k": "stat",
       "stat": "resAll",
       "v": 100,
       "up": 1,
       "note": ""
      }
     ]
    },
    "3": {
     "text": "+200 All Stats",
     "fx": [
      {
       "k": "stat",
       "stat": "mainStat",
       "v": 200,
       "up": 1,
       "note": "+200 All Stats"
      }
     ]
    }
   }
  },
  {
   "id": "mastery",
   "name": "Mastery",
   "class": "All Classes",
   "category": "2-piece set",
   "bonuses": {
    "2": {
     "text": "+2 to All Skills",
     "fx": []
    }
   }
  },
  {
   "id": "practiced-technique",
   "name": "Practiced Technique",
   "class": "All Classes",
   "category": "3-piece set",
   "bonuses": {
    "2": {
     "text": "+5% Attack Speed, +15% Movement Speed",
     "fx": [
      {
       "k": "stat",
       "stat": "attackSpeed",
       "v": 5,
       "up": 1,
       "note": ""
      }
     ]
    },
    "3": {
     "text": "+25% Gold Find, +50% Bonus Kill Experience (+5% at level 70)",
     "fx": []
    }
   }
  },
  {
   "id": "dark-pact",
   "name": "Dark Pact",
   "class": "All Classes",
   "category": "3-piece set",
   "bonuses": {
    "2": {
     "text": "Lucky Hit: Up to a 40% chance to deal 1,500 Cold damage Lucky Hit: Up to a 40% chance to deal 1,500 Fire damage Lucky Hit: Up to a 40% chance to deal 1,500 Lightning damage",
     "fx": []
    }
   }
  },
  {
   "id": "slaughter",
   "name": "Slaughter",
   "class": "All Classes",
   "category": "3-piece set",
   "bonuses": {
    "2": {
     "text": "+5% Damage Reduction, x10% Damage",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 5,
       "up": 1,
       "note": ""
      },
      {
       "k": "mult",
       "bucket": "global",
       "v": 10,
       "up": 1,
       "note": ""
      }
     ]
    },
    "3": {
     "text": "+10% Damage Reduction from Elites, x15% Damage to Elites",
     "fx": [
      {
       "k": "stat",
       "stat": "dr",
       "v": 10,
       "up": 1,
       "note": "Damage Reduction from Elites"
      },
      {
       "k": "mult",
       "bucket": "elite",
       "v": 15,
       "up": 1,
       "note": "Damage to Elites"
      }
     ]
    }
   }
  }
 ]
};
