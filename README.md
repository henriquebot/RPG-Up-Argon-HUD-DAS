# RPG Up · Argon HUD — DAS Bridge

This Foundry VTT module connects Argon Combat HUD for D&D 5e to Darshyne Automation Suite (DAS). Argon displays the controls and DAS handles targeting, action costs, and resource use.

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

## Compatibility
In Foundry VTT 14, we verified that all ten standard action shortcuts in bridge v0.3.0 linked to the expected activities and that the **Use Feature** menu no longer duplicated the standard actions.

DAS Core lists the original Argon HUD modules as incompatible. Foundry may still show that warning when the bridge is active.

## Feedback and contributions
Found a problem? [Open an issue](https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/issues/new) or [submit a pull request](https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/compare) with a fix.

## Development
GitHub Actions validates the manifest and JavaScript syntax. Tag a release as v<module.json version> to publish the module ZIP and manifest.

## License
MIT. See LICENSE.
