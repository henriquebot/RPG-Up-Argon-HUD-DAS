/**
 * RPG Up · Argon HUD — DAS Bridge
 * Foundry VTT v14 / dnd5e 6.x
 *
 * Safe bootstrap only. Combat integration will be implemented against
 * verified public APIs; this file does not replace either combat workflow.
 */
const MODULE_ID = "rpg-up-argon-hud-das";
const REQUIRED_MODULES = ["enhancedcombathud", "enhancedcombathud-dnd5e", "dnd5e-combat"];

Hooks.once("init", () => console.info(`[${MODULE_ID}] Initializing.`));

Hooks.once("ready", () => {
  const missing = REQUIRED_MODULES.filter((id) => !game.modules.get(id)?.active);
  if (missing.length) {
    console.warn(`[${MODULE_ID}] Required modules are not active:`, missing);
    return;
  }

  const das = game.modules.get("dnd5e-combat");
  const dasApi = das?.api;
  if (!dasApi) {
    console.warn(`[${MODULE_ID}] DAS public API unavailable. Combat workflow unchanged.`);
    return;
  }

  console.info(`[${MODULE_ID}] Dependencies detected.`, {
    foundry: game.version,
    system: game.system.version,
    argon: game.modules.get("enhancedcombathud")?.version,
    argonDnd5e: game.modules.get("enhancedcombathud-dnd5e")?.version,
    das: das.version,
    dasApiKeys: Object.keys(dasApi)
  });
  Hooks.callAll(`${MODULE_ID}.ready`, { dasApi });
});
