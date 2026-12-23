# HoloSuite Importer

GM-facing JSON importer for D&D5e on Foundry VTT 14.369 or later with D&D5e 6.1 or later. Open **HoloSuite Importer** from Game Settings or the HoloSuite Core launcher. Use **Copy AI Prompt** for the supported JSON format.

## Updating an actor

Drop an actor or a token on the importer. An update preserves the actor's name and existing items by default. Items with a new name and type are appended, so repeating the same import does not duplicate them. **Replace all items** replaces a world actor's inventory and actions after confirmation, including when the input contains an empty item list. An unlinked token can receive stat updates and new items on its own copy of the actor.

## Midi-QOL

Use the [Midi-QOL release line for D&D5e 6](https://github.com/tposney/midi-qol/releases/download/latest-dnd6/module.json) with its required dependencies. Imported weapons, spells and features use native D&D5e Activities, which Midi-QOL automates according to the world's settings. When Midi-QOL is active during import, a weapon attack with a secondary saving throw links to that save automatically. Put secondary damage in `save.damage.parts` to give the attack and save distinct damage rolls.

Use explicit `activities`, `effects` or `flags` for mechanics that require custom automation. The importer uses structured fields for rules and treats descriptions as reference text.
