[← Retour au README](../README.md)

# SocleTabs

Onglets accessibles, conformes au motif WAI-ARIA « Tabs » (`tablist`, `tab`, `tabpanel`). Les panneaux masqués utilisent `hidden="until-found"` : la recherche du navigateur (`Ctrl+F`) trouve aussi leur texte, et sélectionne l'onglet qui le contient.

```vue
<SocleTabs
  v-model="tab"
  aria-label="Fiche client"
  :tabs="[
    { value: 'general', label: 'Général' },
    { value: 'orders', label: 'Commandes' },
    { value: 'archive', label: 'Archives', disabled: true },
  ]"
>
  <template #general>Coordonnées…</template>
  <template #orders>Liste des commandes…</template>
</SocleTabs>
```

## Props

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `tabs` | `TabItem<T>[]` | (obligatoire) | Onglets affichés. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Onglets au-dessus des panneaux, ou à gauche (à droite en `dir="rtl"`). |
| `activation` | `'auto' \| 'manual'` | `'auto'` | `auto` : un onglet est sélectionné dès qu'il reçoit le focus. `manual` : les flèches déplacent le focus, `Entrée` / `Espace` sélectionnent. Préférez `manual` si l'affichage d'un panneau est coûteux (requête réseau…). |
| `lazy` | `boolean` | `false` | Un panneau n'est rendu qu'à sa première sélection, puis conservé. Son contenu n'est alors pas trouvable par la recherche avant cela. |
| `ariaLabel` | `string` | | Nom accessible de la liste d'onglets. |
| `ariaLabelledby` | `string` | | Id d'un élément visible (un titre) qui nomme la liste d'onglets. Prioritaire sur `ariaLabel`. |

```ts
import type { TabItem } from 'socle-ui'

interface TabItem<V> {
  value: V          // string | number
  label: string
  disabled?: boolean
  class?: HTMLAttributes['class']  // classes du bouton de cet onglet
}
```

`class` et `style` posés sur `<SocleTabs>` s'appliquent au conteneur du composant ; le champ `class` d'un onglet s'applique à son bouton.

## Personnalisation

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `--socle-tabs-bg` | `--socle-color-surface-muted` | Fond du bandeau des onglets. Les panneaux n'ont pas de fond : ils prennent celui de la page. |
| `--socle-tabs-active-bg` | `--socle-color-surface` | Fond de l'onglet sélectionné. |

```vue
<SocleTabs v-model="tab" :tabs="tabs" style="--socle-tabs-bg: transparent" />
```

### Couleur d'un onglet

Les classes du champ `class` d'un onglet sont posées sur son bouton. Pour colorer un onglet seul, redéfinissez-y l'accent : l'indicateur et le texte de l'onglet sélectionné (et tout ce qui utilise l'accent dans le slot `tab`) suivent cette couleur.

```ts
const tabs: TabItem<string>[] = [
  { value: 'general', label: 'Général' },
  {
    value: 'delivery',
    label: 'Livraison',
    class: '[--socle-color-accent:var(--color-amber-700)] [--socle-color-accent-text:var(--color-amber-800)]',
  },
]
```

Si votre thème sombre utilise une autre nuance d'accent, redéfinissez-la aussi pour cet onglet (par exemple avec une classe CSS de votre application). Ne posez pas d'utilitaire qui entre en conflit avec ceux du composant (`border-*`, `bg-*`, `text-*`) : l'ordre des règles CSS Tailwind déciderait du résultat. Redéfinir des variables évite ce conflit.

Le bandeau a une marge intérieure à gauche et en haut (et en bas en vertical) ; pas à droite : la liste peut défiler.

## v-model

- **Valeur** : `T | null`, la `value` de l'onglet sélectionné. Le composant est générique : le type est déduit des onglets.
- **Valeur par défaut** : si le v-model est vide, inconnu ou désigne un onglet désactivé, le premier onglet actif est sélectionné et le v-model mis à jour.

## Slots

| Slot | Props | Description |
| --- | --- | --- |
| *(valeur de l'onglet)* | `{ tab, selected }` | Contenu du panneau de cet onglet : `#general` pour `value: 'general'`, `#[2]` pour `value: 2`. |
| *(défaut)* | `{ tab, selected }` | Contenu des panneaux sans slot nommé : pratique quand tous les panneaux ont la même forme. |
| `tab` | `{ tab, selected }` | Rendu personnalisé du libellé d'un onglet (icône, compteur…). |

Une valeur `tab` ou `default` entrerait en conflit avec ces slots : évitez-les.

```vue
<SocleTabs v-model="year" :tabs="years" aria-label="Année">
  <template #tab="{ tab }">
    {{ tab.label }} <span class="text-xs text-slate-400">({{ counts[tab.value] }})</span>
  </template>
  <template #default="{ tab }">
    <OrdersTable :year="tab.value" />
  </template>
</SocleTabs>
```

Le slot `tab` s'applique à tous les onglets. Pour n'en personnaliser que certains, testez `tab.value` et rendez simplement le libellé pour les autres :

```vue
<SocleTabs v-model="tab" :tabs="tabs" aria-label="Commande">
  <template #tab="{ tab, selected }">
    <span v-if="tab.value === 'delivery'" class="flex items-center gap-2">
      {{ tab.label }}
      <span
        class="rounded-full px-1.5 text-xs"
        :class="selected ? 'bg-socle-accent text-socle-on-accent' : 'bg-socle-border-subtle'"
      >
        {{ parcels }}<span class="sr-only"> colis</span>
      </span>
    </span>
    <template v-else>{{ tab.label }}</template>
  </template>
</SocleTabs>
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
