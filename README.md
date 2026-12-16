# RPG Up · Argon HUD — DAS Bridge

Experimental Foundry VTT integration between Argon Combat HUD (D&D 5e) and Darshyne Automation Suite (DAS).

## Requirements
- Foundry VTT 14 (verified on 14.371)
- D&D 5e system 6.1.x
- Argon Combat HUD CORE (enhancedcombathud)
- Argon Combat HUD D&D 5e (enhancedcombathud-dnd5e)
- DAS Core (dnd5e-combat)

## Installation
Install the dependencies first. In Foundry → Add-on Modules → Install Module, use:

https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/releases/latest/download/module.json

## Current adapter behavior
- Uses DAS api.ui.cell(activity) to show legality reasons and effective action cost on Argon activity buttons.
- Uses DAS api.ui.budget(combatant) to paint action, bonus-action and reaction pips from the authoritative turn budget, including Extra Attack.
- Tracks targeting via dnd5e-combat.targeting and use lifecycle via dnd5e-combat.usage.
- Skips Argon preliminary target picker for DAS-backed activities to avoid competing target-selection flows. Argon still dispatches Item#use / Activity#use; DAS owns the activity lifecycle.
- Does not manually spend actions or resources.
- Keeps unavailable buttons clickable so DAS can display its refusal / override flow.

## Known limitations
Experimental prototype, not production-certified. Validate attacks, Extra Attack, spell templates, multi-target spells, reactions, item-use dialogs, ammunition, and multi-activity items in a test world.

DAS Core currently declares Argon as a conflicting HUD in its manifest. This bridge does not alter the DAS repository or suppress that declaration; Foundry may still show a compatibility warning until DAS revises it.

## Development
GitHub Actions validates the manifest and JavaScript syntax. Tag a release as v<module.json version> to publish the module ZIP and manifest.

## License
MIT. See LICENSE.
