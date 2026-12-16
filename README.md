# RPG Up · Argon HUD — DAS Bridge

A Foundry VTT module to integrate **Argon Combat HUD (D&D 5e)** with **Darshyne's Automation Suite (DAS)**.

> **Status: early development / bootstrap.** This release validates dependencies and exposes a safe integration-ready hook. It does not yet redirect combat actions to DAS.

## Requirements

- Foundry VTT **14**
- D&D 5e system **6.1.0 or newer**
- Argon Combat HUD (CORE) — `enhancedcombathud`
- Argon Combat HUD (DND5E) — `enhancedcombathud-dnd5e`
- DAS · Core — `dnd5e-combat`

## Installation

In Foundry, open **Add-on Modules → Install Module** and paste:

```
https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/releases/latest/download/module.json
```

For development, clone this repository into your Foundry `Data/modules/` directory. The folder must be named `rpg-up-argon-hud-das`.

## Compatibility note

DAS Core currently declares Argon Core and its D&D 5e integration as conflicting modules because both provide a combat HUD. This bridge does not silently alter DAS's manifest or suppress that warning. A coordinated compatibility change in DAS may be required before the two HUDs can be officially supported together.

## Development principles

- DAS remains the single authority for combat rules, action economy, targeting, reactions, and resource consumption.
- Argon remains the presentation and interaction layer.
- Prefer public APIs and documented hooks.
- Avoid monkey-patching private methods; if unavoidable, isolate patches behind strict version checks.
- Fail safely when dependencies or APIs are missing.
- Never run a second automation engine for an action already handled by DAS.

## Planned milestones

1. Dependency and API diagnostics.
2. Argon action dispatch through DAS.
3. DAS-driven action economy and availability feedback.
4. Targeting, range, AoE, and reaction flow.
5. Resource consumption and regression tests.

## License

MIT. See [LICENSE](LICENSE).
