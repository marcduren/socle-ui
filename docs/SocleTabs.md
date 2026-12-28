[← Retour au README](../README.md)

# SocleTabs

Onglets accessibles, conformes au motif WAI-ARIA « Tabs » (`tablist`, `tab`, `tabpanel`). Les panneaux masqués utilisent `hidden="until-found"` : la recherche du navigateur (`Ctrl+F`) trouve aussi leur texte, et sélectionne l'onglet qui le contient.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SocleTab, SocleTabs } from 'socle-ui'

const tab = ref<string | null>(null)
</script>

<template>
  <SocleTabs v-model="tab" aria-label="Fiche client">
    <SocleTab value="general" label="Général">Coordonnées…</SocleTab>
    <SocleTab value="orders" label="Commandes">Liste des commandes…</SocleTab>
    <SocleTab value="archive" label="Archives" disabled />
  </SocleTabs>
</template>
```

Chaque onglet est une balise `SocleTab`, qui réunit son libellé, son état et le contenu de son panneau. L'ordre des balises est celui des onglets.

## Props de SocleTabs

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Onglets au-dessus des panneaux, ou à gauche (à droite en `dir="rtl"`). |
| `activation` | `'auto' \| 'manual'` | `'auto'` | `auto` : un onglet est sélectionné dès qu'il reçoit le focus. `manual` : les flèches déplacent le focus, `Entrée` / `Espace` sélectionnent. Préférez `manual` si l'affichage d'un panneau est coûteux (requête réseau…). |
| `lazy` | `boolean` | `false` | Un panneau n'est rendu qu'à sa première sélection, puis conservé. Son contenu n'est alors pas trouvable par la recherche avant cela. |
| `ariaLabel` | `string` | | Nom accessible de la liste d'onglets. |
| `ariaLabelledby` | `string` | | Id d'un élément visible (un titre) qui nomme la liste d'onglets. Prioritaire sur `ariaLabel`. |

`class` et `style` posés sur `<SocleTabs>` s'appliquent au conteneur du composant.

## SocleTab

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | (obligatoire) | Valeur de l'onglet dans le v-model ; unique parmi les onglets. Pour un nombre : `:value="2"`. |
| `label` | `string` | | Libellé de l'onglet (ou slot `label`). |
| `disabled` | `boolean` | `false` | Désactive l'onglet. |

| Slot | Props | Description |
| --- | --- | --- |
| *(défaut)* | `{ selected }` | Contenu du panneau. |
| `label` | `{ selected }` | Rendu personnalisé du libellé (icône, compteur…). |

`class`, `style` et les autres attributs (`title`, `data-*`…) sont posés sur le **bouton** de l'onglet. Pour habiller le panneau, mettez un élément dans son contenu.

### Onglets dynamiques

`v-if` et `v-for` s'emploient comme sur n'importe quelle balise :

```vue
<SocleTabs v-model="year" aria-label="Année">
  <SocleTab v-for="y in years" :key="y" :value="y" :label="String(y)">
    <OrdersTable :year="y" />
  </SocleTab>
  <SocleTab v-if="isAdmin" value="settings" label="Réglages">…</SocleTab>
</SocleTabs>
```

### Où placer les balises

`SocleTabs` lit les balises `SocleTab` de son slot et rend lui-même les boutons et les panneaux. Elles doivent donc s'y trouver **directement** (au besoin dans un `<template>`), pas dans un élément HTML ni dans un autre composant : un `<MonOnglet>` qui contiendrait un `SocleTab` est ignoré, avec un avertissement en développement. Mettez plutôt votre composant dans le `SocleTab`. Pour la même raison, une `ref` posée sur un `SocleTab` reste vide.

## Personnalisation

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `--socle-tabs-bg` | `--socle-color-surface-muted` | Fond du bandeau des onglets. Les panneaux n'ont pas de fond : ils prennent celui de la page. |
| `--socle-tabs-active-bg` | `--socle-color-surface` | Fond de l'onglet sélectionné. |

```vue
<SocleTabs v-model="tab" style="--socle-tabs-bg: transparent">…</SocleTabs>
```

### Couleur d'un onglet

Les classes d'un `SocleTab` sont posées sur son bouton. Pour colorer un onglet seul, redéfinissez-y l'accent : l'indicateur et le texte de l'onglet sélectionné (et tout ce qui utilise l'accent dans le slot `label`) suivent cette couleur.

```vue
<SocleTab
  value="delivery"
  label="Livraison"
  class="[--socle-color-accent:var(--color-amber-700)] [--socle-color-accent-text:var(--color-amber-800)]"
>
  …
</SocleTab>
```

Si votre thème sombre utilise une autre nuance d'accent, redéfinissez-la aussi pour cet onglet (par exemple avec une classe CSS de votre application). Ne posez pas d'utilitaire qui entre en conflit avec ceux du composant (`border-*`, `bg-*`, `text-*`) : l'ordre des règles CSS Tailwind déciderait du résultat. Redéfinir des variables évite ce conflit.

Le bandeau a une marge intérieure à gauche et en haut (et en bas en vertical) ; pas à droite : la liste peut défiler.

## v-model

- **Valeur** : `T | null`, la `value` de l'onglet sélectionné. Le composant est générique : `T` est déduit de la variable liée (`ref<string | null>(null)`, par exemple). La `value` des `SocleTab` n'est pas comparée à ce type.
- **Valeur par défaut** : si le v-model est vide, inconnu ou désigne un onglet désactivé, le premier onglet actif est sélectionné et le v-model mis à jour.

## Libellé personnalisé

Le slot `label` ne concerne que son onglet ; les autres gardent leur prop `label` :

```vue
<SocleTab value="delivery">
  <template #label="{ selected }">
    <span class="flex items-center gap-2">
      Livraison
      <span
        class="rounded-full px-1.5 text-xs"
        :class="selected ? 'bg-socle-accent text-socle-on-accent' : 'bg-socle-border-subtle'"
      >
        {{ parcels }}<span class="sr-only"> colis</span>
      </span>
    </span>
  </template>

  Suivi des colis…
</SocleTab>
```

Le contenu du slot fait partie du nom accessible de l'onglet : une icône décorative porte `aria-hidden="true"`, et un compteur gagne à être complété par un texte `sr-only` (« 2 colis » plutôt que « 2 »).

## Clavier

Un seul onglet est dans l'ordre de tabulation : l'onglet sélectionné. `Tab` passe ensuite au panneau.

| Touche | Action |
| --- | --- |
| `←` / `→` | Onglet précédent / suivant, en bouclant (horizontal ; inversé en `dir="rtl"`). |
| `↑` / `↓` | Onglet précédent / suivant, en bouclant (vertical). |
| `Début` / `Fin` | Premier / dernier onglet. |
| `Entrée` / `Espace` | Sélectionne l'onglet qui a le focus (mode `manual`). |

Les onglets désactivés sont sautés.

## Fonctionnement

- **Panneaux** : tous sont rendus (sauf avec `lazy`) et simplement masqués : l'état d'un formulaire placé dans un onglet est conservé quand on change d'onglet.
- **Recherche du navigateur** : un panneau masqué porte `hidden="until-found"`. Quand la recherche y trouve du texte, le navigateur déclenche `beforematch` et le composant sélectionne l'onglet. Le panneau d'un onglet désactivé porte un `hidden` simple, que la recherche ne révèle pas. Sans prise en charge de `until-found`, les panneaux masqués restent invisibles à la recherche.
- **Mise en page** : un panneau masqué garde sa boîte (`content-visibility: hidden`, hauteur nulle). L'espacement entre les onglets et le panneau est donc porté par le contenu et non par le panneau.
- **Débordement** : en horizontal, la liste défile si les onglets ne tiennent pas en largeur ; le focus amène l'onglet dans la zone visible.

## Migration depuis la prop `tabs`

Jusqu'à la 0.16, les onglets étaient passés dans un tableau et leur contenu dans des slots nommés.

| Avant | Après |
| --- | --- |
| `:tabs="[{ value: 'general', label: 'Général' }]"` | `<SocleTab value="general" label="Général">` |
| `<template #general>…</template>` | contenu du `SocleTab` |
| `<template #default="{ tab }">` | `SocleTab` avec `v-for` |
| `<template #tab="{ tab, selected }">` | `<template #label="{ selected }">` dans le `SocleTab` concerné |
| champs `disabled` et `class` | attributs `disabled` et `class` du `SocleTab` |
| type `TabItem` | supprimé : déclarez votre propre type si vous bouclez sur un tableau |
