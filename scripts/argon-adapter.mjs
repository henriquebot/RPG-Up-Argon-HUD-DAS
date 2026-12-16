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
  try {
    verdict = dasApi.ui.cell(activity);
    const cost = button.dasPotionMode;
    if (cost && dasApi.ui.issues) verdict = { ...verdict, cost, issues: dasApi.ui.issues(activity, { cost }) };
  }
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
  const token = ui.ARGON?._token?.document ?? actor.token;
  const list = game.combat.combatants;
  if (token) return list.find(c => c.tokenId === token.id && c.actor?.uuid === actor.uuid) ?? null;
  return list.find(c => c.actor?.uuid === actor.uuid) ?? null;
}

function decorateActionPanel(panel) {
  if (!panel?.element || !dasApi) return;
  if (!game.combat?.started) {
    panel.element.classList.remove("das-argon-budget-unavailable");
    delete panel.element.dataset.dasBudget;
    delete panel.element.dataset.dasAvailable;
    panel.element.querySelectorAll(".das-budget-available").forEach(pip => pip.classList.remove("das-budget-available"));
    return;
  }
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
  for (const panel of ui.ARGON.components?.main ?? []) {
    decorateActionPanel(panel);
    for (const slot of panel._buttons ?? []) {
      for (const b of slot.button1 ? [slot.button1, slot.button2] : [slot]) {
        if (b && Object.hasOwn(b, "activity")) decorateItemButton(b);
      }
    }
  }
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
  Hooks.on("renderDND5eSpecialActionButtonArgonComponent", b => {
    if (Object.hasOwn(b, "activity")) decorateItemButton(b);
  });
  Hooks.on("renderActionPanelArgonComponent", decorateActionPanel);
  Hooks.on(DAS_ID + ".targeting", scheduleHudRefresh);
  Hooks.on(DAS_ID + ".usage", (event) => { if (event?.phase === "end") scheduleHudRefresh(); });
  for (const hook of ["updateCombat", "deleteCombat", "updateCombatant", "updateActor", "updateItem", "createItem", "deleteItem", "createActiveEffect", "updateActiveEffect", "deleteActiveEffect", "canvasReady"]) {
    Hooks.on(hook, scheduleHudRefresh);
  }
  console.info("[" + MODULE_ID + "] Argon <-> DAS adapter initialized.");
  scheduleHudRefresh();
}

// Argon builds its panel instances after argonInit. Observe registration only
// during that synchronous hook, before the D&D adapter registers on setup.
Hooks.once("argonInit", Core => {
  if (game.system.id !== "dnd5e" || !game.modules.get(DAS_ID)?.active) return;
  const register = Core.defineMainPanels;
  if (typeof register !== "function") return;
  const observe = function (classes, ...args) {
    for (const Panel of classes) {
      if (!["DND5eActionActionPanel", "DND5eBonusActionPanel"].includes(Panel.name)) continue;
      const build = Panel.prototype._getButtons;
      Panel.prototype._getButtons = async function (...params) {
        const buttons = await build.apply(this, params);
        if (!dasApi || !this.actor) return buttons;
        return adaptButtons(this, buttons, Core.ARGON.MAIN.BUTTONS.SplitButton);
      };
    }
    return register.call(this, classes, ...args);
  };
  Core.defineMainPanels = observe;
  queueMicrotask(() => { if (Core.defineMainPanels === observe) Core.defineMainPanels = register; });
});

const basicKeys = ["disengage", "dodge", "ready", "hide", "dash", "shove", "help", "search", "escape", "improvised"];
const activities = item => Array.from(item.system?.activities ?? []);
const kindOf = item => item.flags?.[DAS_ID]?.basicAction;
const ownerItem = entry => entry.item ?? entry;

function dasActions(actor) {
  const actions = new Map();
  for (const item of actor.items) {
    const key = kindOf(item);
    const list = activities(item);
    if (basicKeys.includes(key) && list.length === 1) actions.set(key, list[0]);
    if (key === "unarmed" || item.system?.identifier === "unarmed-strike") {
      const saves = list.filter(a => a.type === "save");
      const shove = saves.find(a => a.id === "dnd5eCombatGrShv") ?? (saves.length === 1 && saves[0]);
      if (shove) actions.set("shove", shove);
    }
  }
  return actions;
}

function bindUse(button, activity, mode) {
  Object.defineProperty(button, "activity", { configurable: true, get: () => activity });
  button.dasPotionMode = mode;
  button._onPreLeftClick = button._onLeftClick = event => {
    if (activity.actor !== button.actor || button.actor.items.get(activity.item.id) !== activity.item) return;
    if (mode && !dasApi.ui.potion?.(activity)) return ui.ARGON.refresh();
    const config = mode ? { event, [DAS_ID]: { potionMode: mode } } : { event };
    return activity.use(config, { event });
  };
}

function routeActions(actor, buttons, Split) {
  const mapped = new Set();
  const actions = dasActions(actor);
  let Special;
  function route(button, key) {
    const activity = actions.get(key);
    if (!activity) {
      if (basicKeys.includes(key)) {
        button._onLeftClick = button._onPreLeftClick = () => ui.notifications.warn(
          game.i18n.lang.startsWith("pt") ? "DAS | Ação ausente na ficha: " + button.label
            : "DAS | Missing actor action: " + button.label);
      }
      return;
    }
    if (key === "shove") {
      Object.defineProperties(button, { label: { value: button.label }, icon: { value: button.icon } });
    }
    button.item = button.actorItem = activity.item;
    bindUse(button, activity);
    mapped.add(activity.item.id);
    actions.delete(key);
  }
  for (const slot of buttons) {
    for (const button of slot.button1 ? [slot.button1, slot.button2] : [slot]) {
      if (button?.constructor.name !== "DND5eSpecialActionButton") continue;
      Special = button.constructor;
      const key = button.specialAction || basicKeys.find(k =>
        game.i18n.localize("enhancedcombathud-dnd5e.items." + k + ".name") === button.label);
      route(button, key);
    }
  }
  // Respect "Show Special Actions" off. Only remove entries actually routed.
  if (!Special) return;
  const extra = [];
  for (const [key, activity] of actions) {
    const button = new Special({ name: activity.item.name });
    route(button, key);
    extra.push(button);
  }
  while (extra.length >= 2) buttons.push(new Split(extra.shift(), extra.shift()));
  buttons.push(...extra);
  for (const menu of buttons) {
    if (menu.type === "feat") menu.items = menu.items.filter(entry => {
      const item = ownerItem(entry);
      return !mapped.has(item.id) || kindOf(item) === "unarmed" || !kindOf(item);
    });
  }
}

function adaptButtons(panel, buttons, Split) {
  const mode = panel.colorScheme === 0 ? "action" : "bonus";
  const Menu = buttons.find(b => b.constructor.name === "DND5eButtonPanelButton")?.constructor;
  if (mode === "action") routeActions(panel.actor, buttons, Split);
  if (typeof dasApi.ui.potion === "function") {
    const potions = new Set();
    for (const item of panel.actor.items) {
      if (item.type !== "consumable" || item.system.identified === false) continue;
      for (const activity of activities(item)) {
        if (dasApi.ui.potion(activity)) potions.add(activity);
      }
    }
    let menu = buttons.find(b => b.type === "consumable");
    if (potions.size && !menu && Menu) {
      menu = new Menu({ type: "consumable", color: panel.colorScheme, items: [] });
      buttons.push(menu);
    }
    if (menu && potions.size) {
      for (const activity of potions) {
        const index = menu.items.findIndex(e => e === activity || e === activity.item);
        if (index < 0) menu.items.push(activity);
        else menu.items[index] = activity;
      }
      const build = menu._getPanel;
      menu._getPanel = async function (...args) {
        const result = await build.apply(this, args);
        for (const button of result._buttons ?? []) {
          const a = button.activity;
          if (a && potions.has(a)) bindUse(button, a, mode);
        }
        return result;
      };
    }
  }
  return buttons.filter(b => b.type !== "feat" || b.items.length || b.hasContents);
}
