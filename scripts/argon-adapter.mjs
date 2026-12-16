/** Argon presentation adapter for DAS. DAS remains the activity/rules authority. */
const DAS_ID = "dnd5e-combat";
const MODULE_ID = "rpg-up-argon-hud-das";
let dasApi;
let scheduleHudRefresh;

function activityOf(button) {
  try { const activity = button?.activity; return activity?.item && activity?.actor ? activity : null; }
  catch (error) { console.debug("[" + MODULE_ID + "] Could not resolve Argon activity.", error); return null; }
}

function decorateItemButton(button) {
  if (!button?.element || !dasApi) return;
  const activity = activityOf(button);
  const element = button.element;
  if (!activity) {
    element.classList.remove("das-argon-unavailable", "das-argon-forceable", "das-argon-locked");
    delete element.dataset.dasCost; delete element.dataset.dasIssues; delete element.dataset.dasForceable;
    return;
  }
  let verdict;
  try { verdict = dasApi.ui.cell(activity); }
  catch (error) { console.debug("[" + MODULE_ID + "] DAS legality check failed.", error); return; }
  const issues = Array.isArray(verdict?.issues) ? verdict.issues : [];
  const unavailable = issues.length > 0;
  const reason = issues.filter(Boolean).join(" · ");
  element.classList.toggle("das-argon-unavailable", unavailable);
  element.classList.toggle("das-argon-forceable", unavailable && verdict?.forceable !== false);
  element.classList.toggle("das-argon-locked", unavailable && verdict?.forceable === false);
  element.dataset.dasCost = verdict?.cost ?? "none";
  element.dataset.dasIssues = JSON.stringify(issues);
  element.dataset.dasForceable = String(verdict?.forceable !== false);
  if (unavailable) {
    element.title = reason;
    element.setAttribute("aria-label", [button.label, reason].filter(Boolean).join(". "));
  } else {
    element.removeAttribute("title");
    element.setAttribute("aria-label", button.label ?? activity.name);
  }
  // DAS owns target selection. Avoid Argon opening a competing preliminary picker.
  if (!button.__rpgUpDasTargetingAdapter && typeof button._onLeftClick === "function") {
    button._onPreLeftClick = function (event) { return this._onLeftClick(event); };
    button.__rpgUpDasTargetingAdapter = true;
  }
}

function combatantFor(actor) {
  if (!actor || !game.combat) return null;
  return game.combat.combatants.find((c) => c.actorId === actor.id || c.actor?.uuid === actor.uuid) ?? null;
}

function decorateActionPanel(panel) {
  if (!panel?.element || !dasApi || !game.combat?.started) return;
  const cost = new Map([[0, "action"], [1, "bonus"], [3, "reaction"]]).get(panel.colorScheme);
  if (!cost) return;
  const combatant = combatantFor(panel.actor);
  if (!combatant) return;
  let budget;
  try { budget = dasApi.ui.budget(combatant); }
  catch (error) { console.debug("[" + MODULE_ID + "] DAS budget read failed.", error); return; }
  if (!budget) return;
  const available = budget[cost] === true;
  panel.element.dataset.dasBudget = cost;
  panel.element.dataset.dasAvailable = String(available);
  panel.element.classList.toggle("das-argon-budget-unavailable", !available);
  panel.element.querySelectorAll(".actions-uses-container .action-pip").forEach((pip, index) => {
    pip.classList.toggle("actions-used", index > 0 || !available);
    pip.classList.toggle("das-budget-available", available && index === 0);
  });
}

function decorateHud() {
  if (!ui.ARGON?.rendered || !dasApi) return;
  for (const button of ui.ARGON.itemButtons ?? []) decorateItemButton(button);
  for (const panel of ui.ARGON.components?.main ?? []) decorateActionPanel(panel);
  const targeting = dasApi.ui.targeting?.() ?? null;
  const root = ui.ARGON.element;
  if (!root) return;
  root.classList.toggle("das-argon-targeting", !!targeting);
  if (targeting) {
    root.dataset.dasTargetPrompt = targeting.prompt ?? "";
    root.dataset.dasTargetsPicked = String(targeting.picked ?? 0);
    root.dataset.dasTargetsTotal = String(targeting.total ?? 0);
  } else {
    delete root.dataset.dasTargetPrompt; delete root.dataset.dasTargetsPicked; delete root.dataset.dasTargetsTotal;
  }
}

export function initializeArgonAdapter() {
  if (game.system.id !== "dnd5e") return;
  dasApi = game.modules.get(DAS_ID)?.api;
  if (!dasApi?.ui?.cell || !dasApi?.ui?.budget || !dasApi?.ui?.targeting) {
    console.error("[" + MODULE_ID + "] Required DAS public UI API unavailable. Adapter disabled."); return;
  }
  scheduleHudRefresh = foundry.utils.debounce(decorateHud, 80);
  Hooks.on("renderDND5eItemButtonArgonComponent", decorateItemButton);
  Hooks.on("renderActionPanelArgonComponent", decorateActionPanel);
  Hooks.on(DAS_ID + ".targeting", scheduleHudRefresh);
  Hooks.on(DAS_ID + ".usage", (event) => { if (event?.phase === "end") scheduleHudRefresh(); });
  for (const hook of ["updateCombat", "updateCombatant", "updateActor", "updateItem", "createItem", "deleteItem", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "canvasReady"]) {
    Hooks.on(hook, scheduleHudRefresh);
  }
  console.info("[" + MODULE_ID + "] Argon <-> DAS adapter initialized.");
  scheduleHudRefresh();
}
