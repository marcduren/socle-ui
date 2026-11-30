[← Retour au README](../README.md)

# SocleTable, SocleRow, SocleCell

Tableau complet, prêt à l'emploi : `SocleTable` pose le conteneur défilant, le `<table>`, les en-têtes ([`SocleHeadRow`](SocleHeadRow.md) : tri et redimensionnement des colonnes) et le corps. Les lignes s'écrivent avec `SocleRow` et `SocleCell`.

Comme `SocleHeadRow`, `SocleTable` ne trie pas les lignes : il tient à jour `v-model:sort`, et l'appelant trie ses données, avec [`sortRows()`](SocleHeadRow.md#tri--sortrows) ou sa propre fonction.

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { SocleCell, SocleRow, SocleTable, sortRows, type TableColumn, type TableSort } from 'socle-ui'

const columns: TableColumn<Order>[] = [
  { name: 'ref', label: 'Référence', sortable: true, width: 150 },
  { name: 'client', label: 'Client', sortable: true, width: 220 },
  { name: 'date', label: 'Date', type: 'date', sortable: true, width: 120 },
  { name: 'amount', label: 'Montant', type: 'number', sortable: true, width: 130 },
]

const sort = ref<TableSort | null>(null)
const rows = computed(() => sortRows(orders.value, columns, sort.value))
</script>

<template>
  <SocleTable v-model:sort="sort" :columns="columns" caption="Commandes" storage-key="commandes-largeurs">
    <SocleRow v-for="o in rows" :key="o.id">
      <SocleCell header>{{ o.ref }}</SocleCell>
      <SocleCell>{{ o.client }}</SocleCell>
      <SocleCell>{{ formatDate(o.date) }}</SocleCell>
      <SocleCell>{{ formatAmount(o.amount) }}</SocleCell>
    </SocleRow>

    <template #empty>Aucune commande.</template>
  </SocleTable>
</template>
```

Chaque `SocleCell` occupe la colonne de même position dans `columns` : la cellule « Montant » ci-dessus, dans une colonne `number`, est alignée à droite d'elle-même.

## SocleTable

### Props

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `columns` | `TableColumn<R>[]` | (obligatoire) | Colonnes du tableau. Voir [`TableColumn`](SocleHeadRow.md#props). |
| `caption` | `string` | | Titre du tableau (`<caption>`), lu par les lecteurs d'écran. Recommandé. |
| `captionVisible` | `boolean` | `false` | Affiche le titre au-dessus du tableau (sinon, il est seulement lu). |
| `striped` | `boolean` | `false` | Une ligne sur deux sur fond teinté. |
| `hover` | `boolean` | `true` | Teinte la ligne survolée. |
| `dense` | `boolean` | `false` | Cellules resserrées. |
| `autoTableWidth` | `boolean` | `true` | Transmis à `SocleHeadRow`. |
| `step` | `number` | `10` | Transmis à `SocleHeadRow`. |
| `storageKey` | `string` | | Transmis à `SocleHeadRow` : mémorise les largeurs dans `localStorage`. |
| `labels` | `Partial<{ resize: string }>` | | Transmis à `SocleHeadRow`. |

### v-model

`v-model:sort` et `v-model:widths`, transmis à `SocleHeadRow` : voir [v-model](SocleHeadRow.md#v-model). Tous deux sont facultatifs.

### Slots

| Slot | Props | Description |
| --- | --- | --- |
| `default` | | Lignes du tableau : des `SocleRow` (des `<tr>` conviennent aussi). |
| `header` | `{ column, direction }` | Contenu d'un en-tête, à la place du libellé (transmis à `SocleHeadRow`). |
| `caption` | | Titre du tableau, à la place de la prop `caption`. |
| `empty` | | Affiché sur toute la largeur quand le slot par défaut ne rend aucune ligne (liste vide, filtre sans résultat). |

## SocleRow

Une ligne du corps : un `<tr>` aux bordures et teintes du tableau. Les attributs et écouteurs (`class`, `@click`, `data-*`…) passent sur le `<tr>`.

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `selected` | `boolean` | `false` | Teinte la ligne avec la couleur d'accent. |

`selected` n'est qu'un signal visuel : l'état sélectionné doit aussi se lire dans la ligne, par une case à cocher par exemple (voir la démo).

## SocleCell

Une cellule : `<td>`, ou `<th scope="row">` avec `header`. Les attributs (`class`, `colspan`…) passent sur l'élément.

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `header` | `boolean` | `false` | En-tête de ligne (`<th scope="row">`) : les lecteurs d'écran l'annoncent avec chaque cellule de la ligne. À donner à la cellule qui identifie la ligne (référence, nom). |
| `align` | `'left' \| 'center' \| 'right'` | selon la colonne | Alignement horizontal. Par défaut, à droite pour une colonne `number`, à gauche sinon. |
| `wrap` | `boolean` | `false` | Laisse le texte passer à la ligne au lieu de le tronquer (« … »). |

- **Colonne** : la cellule lit la colonne de même position dans `columns` (en comptant les `colspan` des cellules précédentes). Une colonne `number` est alignée à droite, en chiffres tabulaires, comme son en-tête.
- **Largeur** : les colonnes ont une largeur fixe ; le texte trop long est tronqué. Avec `wrap`, la ligne grandit en hauteur.
- **Espacement** : resserré quand `SocleTable` a `dense`.

## Accessibilité

- Donnez un titre au tableau (`caption`) : il est annoncé à l'entrée dans le tableau.
- Marquez la cellule qui identifie chaque ligne avec `header`.
- Le tri et le redimensionnement au clavier sont ceux de [`SocleHeadRow`](SocleHeadRow.md#accessibilité-et-clavier).
- Une colonne sans libellé visible (cases à cocher, actions) garde un libellé dans `columns`, masqué à l'écran avec le slot `header` :

```vue
<template #header="{ column }">
  <span v-if="column.name === 'select'" class="sr-only">{{ column.label }}</span>
  <template v-else>{{ column.label }}</template>
</template>
```
