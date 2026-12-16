# RPG Up · Argon HUD — DAS Bridge

[Português (Brasil)](#pt-br) · [English](#english)

<a id="pt-br"></a>

## Português (Brasil)

Integra o Argon Combat HUD ao DAS no D&D 5e. O Argon exibe os comandos e o DAS gerencia a seleção de alvos, o custo das ações e o consumo de recursos. DAS é a sigla de Darshyne Automation Suite.

### Requisitos

- Foundry VTT 14 (testado na versão 14.371)
- Sistema D&D 5e 6.1.x
- Argon Combat HUD CORE (`enhancedcombathud`)
- Argon Combat HUD D&D 5e (`enhancedcombathud-dnd5e`)
- DAS Core (`dnd5e-combat`)

### Instalação e atualização

1. Instale as dependências acima.
2. Na configuração do Foundry, abra **Módulos → Instalar módulo** e cole o endereço abaixo no campo **URL do manifesto**.
3. Instale o módulo e ative-o no mundo junto com as dependências.

```text
https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/releases/latest/download/module.json
```

Já instalou? Clique em **Atualizar** na lista de módulos. O endereço do manifesto continua o mesmo.

### Como funciona

- Os botões de ações padrão usam as atividades da ficha. O atalho **Empurrar (Shove)** abre a atividade compartilhada de agarrar ou empurrar do ataque desarmado.
- As ações padrão vinculadas aos botões deixam de aparecer em **Usar habilidade (Use Feature)**.
- Com a regra de poções de cura do DAS ativa, as poções compatíveis aparecem em **Usar item (Use Item)** nos dois painéis. Com uma ação, a cura é máxima. Com uma ação bônus, o DAS rola a cura.
- O HUD consulta o DAS para exibir o custo de cada atividade, os motivos de indisponibilidade e as ações, ações bônus e reações restantes. O indicador de ação considera o Ataque Extra.
- Para atividades integradas, o Argon pula sua seleção inicial de alvos. Os botões continuam clicáveis para que o DAS explique uma restrição ou permita prosseguir quando aplicável.

### Compatibilidade

No Foundry VTT 14 com a versão 0.3.0 do módulo, verificamos que os dez atalhos apontavam para as atividades esperadas e que as ações padrão deixaram de aparecer em duplicidade no menu **Usar habilidade**.

O DAS Core declara os módulos originais do Argon incompatíveis. O Foundry ainda pode exibir esse aviso com a integração ativa.

### Problemas e contribuições

Encontrou algum problema? [Abra uma issue no GitHub](https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/issues/new). Se já tiver uma correção, [envie um pull request](https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/compare).

### Desenvolvimento

A integração consulta `api.ui.cell(activity)` e `api.ui.budget(combatant)` e acompanha os eventos `dnd5e-combat.targeting` e `dnd5e-combat.usage`. O uso passa por `Item#use` ou `Activity#use`. O módulo não desconta ações nem recursos por conta própria.

O GitHub Actions valida o manifesto e a sintaxe JavaScript. Para publicar o ZIP e o manifesto, crie uma tag com o prefixo `v` seguido da versão do `module.json`, por exemplo, `v0.3.0`.

### Licença

[MIT](LICENSE)

---

## English

Connects Argon Combat HUD to DAS for D&D 5e. Argon displays the controls and DAS handles targeting, action costs, and resource use. DAS stands for Darshyne Automation Suite.

### Requirements

- Foundry VTT 14 (tested on 14.371)
- D&D 5e system 6.1.x
- Argon Combat HUD CORE (`enhancedcombathud`)
- Argon Combat HUD D&D 5e (`enhancedcombathud-dnd5e`)
- DAS Core (`dnd5e-combat`)

### Installation and updates

1. Install the dependencies listed above.
2. In Foundry Setup, open **Add-on Modules → Install Module** and paste the URL below into **Manifest URL**.
3. Install the module and enable it in your world along with its dependencies.

```text
https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/releases/latest/download/module.json
```

Already installed? Click **Update** in the module list. The manifest URL stays the same.

### How it works

- Standard action buttons use activities from the actor’s sheet. **Shove** opens the shared Grapple/Shove activity on Unarmed Strike.
- Standard actions linked to dedicated buttons no longer appear in **Use Feature**.
- When the DAS healing potion rule is enabled, eligible potions appear under **Use Item** in both panels. Using an action gives maximum healing. Using a bonus action lets DAS roll for healing.
- The HUD asks DAS for activity costs, reasons an activity is unavailable, and the remaining actions, bonus actions, and reactions. The action indicator accounts for Extra Attack.
- Argon skips its initial target picker for integrated activities. Buttons remain clickable so DAS can explain restrictions or offer an override when available.

### Compatibility

In Foundry VTT 14 with bridge version 0.3.0, we verified that all ten shortcuts linked to the expected activities and that **Use Feature** no longer duplicated standard actions.

DAS Core lists the original Argon modules as incompatible. Foundry may still display that warning while the bridge is active.

### Issues and contributions

Found a problem? [Open an issue on GitHub](https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/issues/new). If you have a fix, [submit a pull request](https://github.com/henriquebot/RPG-Up-Argon-HUD-DAS/compare).

### Development

The bridge queries `api.ui.cell(activity)` and `api.ui.budget(combatant)` and listens for `dnd5e-combat.targeting` and `dnd5e-combat.usage`. Activities run through `Item#use` or `Activity#use`. The bridge never spends actions or resources directly.

GitHub Actions validates the manifest and JavaScript syntax. To publish the ZIP and manifest, create a tag with the prefix `v` followed by the version in `module.json`, for example, `v0.3.0`.

### License

[MIT](LICENSE)
