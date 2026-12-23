export const IMPORTER_SCHEMA_PROMPT = `Create one valid JSON object for HoloSuite Importer on Foundry V14 with D&D5e 6.1 and optional Midi-QOL.

Return JSON only. Do not wrap it in markdown. Do not add commentary.

The importer supports these top-level types:
- Actor types: "npc", "character"
- Item types: "weapon", "equipment", "consumable", "feat", "spell"

Required top-level fields:
- "type": one of the supported type strings
- "name": the actor or item name

General optional fields:
- "img": image path or URL
- "description": text description for items and embedded actions
- "source": source label
- "activities": optional advanced D&D5e 6.1 system.activities object keyed by 16-character Foundry IDs. Supply this only when you know the current schema. Explicit activities take precedence over generated activities.
- "effects" and "flags": optional native Foundry Active Effect objects and document flags for advanced automation. Only supply known data. Use "transfer": false for item effects applied by an activity.
- "system": optional advanced D&D5e system data passthrough. Prefer the friendly top-level fields below unless a specific D&D5e field is required.

NPC or character actor shape:
{
  "type": "npc",
  "name": "Goblin Raider",
  "img": "icons/svg/mystery-man.svg",
  "details": {
    "cr": 2,
    "alignment": "neutral evil",
    "size": "small",
    "creatureType": "humanoid"
  },
  "attributes": {
    "ac": 15,
    "hp": 32,
    "speed": {
      "walk": 30,
      "climb": 20
    }
  },
  "abilities": {
    "str": 8,
    "dex": 16,
    "con": 12,
    "int": 10,
    "wis": 8,
    "cha": 8
  },
  "skills": {
    "ste": 1,
    "prc": 1
  },
  "senses": {
    "darkvision": 60
  },
  "languages": ["common", "goblin"],
  "traits": [],
  "actions": [],
  "bonusActions": [],
  "reactions": [],
  "legendaryActions": [],
  "spellcasting": []
}

Actor embedded item arrays:
- "traits", "actions", "bonusActions", "reactions", and "legendaryActions" become D&D5e feat or weapon items.
- "spellcasting" entries become D&D5e spell items.
- Embedded entries require "name". If "type" is omitted, a weapon attack or a "weaponType" creates a weapon. Saving-throw and damage-only actions default to feats. The containing action group supplies the activation type when omitted.
- For executable actions, specify "activation", "actionType", "damage", "save", "range", "target", and "uses" as applicable. Supported attack codes are "mwak", "rwak", "msak", and "rsak". Use "save" for a saving throw, "heal" for healing, or "damage" for damage without an attack or save.
- Normal weapon attacks add the attacker's ability modifier and proficiency as applicable. "attackBonus" adds a modifier on top of that. To reproduce a fixed statblock to-hit modifier, use "flatAttack": true and set "attackBonus" to the stated modifier. Optional "ability" chooses the attack ability.
- Enter weapon base damage dice without the ability modifier when D&D5e should add it. Keep other fixed damage bonuses in the formula.
- A saving throw uses "save": { "ability": "dex", "dc": 14, "scaling": "flat", "onSave": "half" }. Set "onSave" to "none", "half", or "full". Omit "dc" and use "scaling": "spell" for the owner's spell save DC.
- For a weapon hit that also triggers a save, keep the attack damage in "damage.parts" and put any additional damage in "save.damage.parts". If Midi-QOL is active during import, the generated attack triggers the save on a hit.
- Limited uses can be given as "uses": { "max": 2, "value": 2, "per": "day" }. Set "per" to "sr", "lr", "day", "dawn", or "dusk" as appropriate. Use "recharge": { "value": 5, "charged": true } for a Recharge 5–6 ability.
- Include "concentration" in a spell's "properties" when appropriate. Keep range, target count or area, and duration structured so automation can read them.

Common embedded action shape:
{
  "name": "Scimitar",
  "type": "weapon",
  "description": "Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 6 slashing damage.",
  "activation": { "type": "action", "cost": 1 },
  "range": { "value": 5, "units": "ft" },
  "target": { "value": 1, "type": "creature" },
  "actionType": "mwak",
  "damage": {
    "parts": [["1d6", "slashing"]]
  },
  "properties": ["fin", "lgt"],
  "weaponType": "martialM"
}

Common non-attack feature shape:
{
  "name": "Nimble Escape",
  "type": "feat",
  "description": "The goblin can take the Disengage or Hide action as a bonus action on each of its turns.",
  "activation": { "type": "bonus", "cost": 1 }
}

Standalone weapon/item fields:
{
  "type": "weapon",
  "name": "Arc Blade",
  "img": "icons/weapons/swords/sword-blue.webp",
  "description": "A humming blade of condensed energy.",
  "quantity": 1,
  "weight": 3,
  "price": 250,
  "rarity": "rare",
  "equipped": false,
  "proficient": true,
  "weaponType": "martialM",
  "activation": { "type": "action", "cost": 1 },
  "range": { "value": 5, "units": "ft" },
  "actionType": "mwak",
  "damage": {
    "parts": [["1d8 + @mod", "slashing"]]
  },
  "properties": ["fin", "mgc"]
}

Standalone spell fields:
{
  "type": "spell",
  "name": "Flare Bolt",
  "img": "icons/magic/fire/projectile-fireball-smoke-orange.webp",
  "description": "A bolt of bright fire streaks toward a target.",
  "level": 1,
  "school": "evo",
  "activation": { "type": "action", "cost": 1 },
  "range": { "value": 120, "units": "ft" },
  "target": { "value": 1, "type": "creature" },
  "duration": { "value": null, "units": "inst" },
  "actionType": "rsak",
  "damage": {
    "parts": [["2d6", "fire"]]
  },
  "preparation": { "mode": "prepared", "prepared": true }
}

Validation rules:
- "type" and "name" are required.
- CR must be 0-30 or "1/8", "1/4", "1/2".
- Size may use friendly names: "tiny", "small", "medium", "large", "huge", or "gargantuan".
- Ability scores must be whole numbers from 1 to 30.
- Speed must be an object using any of: "walk", "fly", "swim", "burrow", "climb".
- Spell level must be a whole number from 0 to 9.

Create one complete JSON object that matches this schema. Prefer concise, playable D&D5e data over exhaustive fields.`;
