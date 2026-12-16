/** RPG Up · Argon HUD — DAS Bridge | Foundry VTT v14 / dnd5e 6.x */
import { initializeArgonAdapter } from "./argon-adapter.mjs";
const MODULE_ID = "rpg-up-argon-hud-das";
const REQUIRED_MODULES = ["enhancedcombathud", "enhancedcombathud-dnd5e", "dnd5e-combat"];
Hooks.once("init", () => console.info("[" + MODULE_ID + "] Initializing."));
Hooks.once("ready", () => {
  const missing = REQUIRED_MODULES.filter((id) => !game.modules.get(id)?.active);
  if (missing.length) { console.warn("[" + MODULE_ID + "] Required modules are not active:", missing); return; }
  const das = game.modules.get("dnd5e-combat");
  if (!das?.api?.ui?.cell || !das?.api?.ui?.budget || !das?.api?.ui?.targeting) {
    console.error("[" + MODULE_ID + "] Required DAS public UI API unavailable. Adapter disabled."); return;
  }
  console.info("[" + MODULE_ID + "] Dependencies detected.", { foundry: game.version, system: game.system.version, argon: game.modules.get("enhancedcombathud")?.version, argonDnd5e: game.modules.get("enhancedcombathud-dnd5e")?.version, das: das.version });
  initializeArgonAdapter();
  Hooks.callAll(MODULE_ID + ".ready", { dasApi: das.api });
});
