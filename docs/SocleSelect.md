[← Retour au README](../README.md)

# SocleSelect

Liste déroulante personnalisée, accessible au clavier (rôle `combobox` + `listbox`). La liste est un popover placé au-dessus du reste de la page (*top layer*) et ancré au bouton. S'il manque de place en bas, elle s'ouvre au-dessus du bouton.

```vue
<SocleSelect
  v-model="country"
  label="Pays"
  name="country"
  :options="[
    { value: 'fr', label: 'France' },
    { value: 'be', label: 'Belgique' },
    { value: 'lu', label: 'Luxembourg', disabled: true },
  ]"
  hint="Pays de livraison."
  :error="errors.country"
  required
/>
```

## Props

En plus des [props communes](../README.md#champs-de-formulaire) :

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `options` | `SelectItem<T>[]` | (obligatoire) | Options proposées, éventuellement regroupées (voir [Groupes d'options](#groupes-doptions)). |
| `placeholder` | `string` | `'Sélectionner…'` | Texte affiché tant qu'aucune option n'est choisie. |
| `ariaLabel` | `string` | | Nom accessible quand il n'y a pas de `label` visible. À défaut, c'est le placeholder qui sert de nom. |

```ts
import type { SelectGroup, SelectItem, SelectOption } from 'socle-ui'

interface SelectOption<V> {
  value: V          // string | number
  label: string
  disabled?: boolean
}

interface SelectGroup<V> {
  label: string
  options: SelectOption<V>[]
  disabled?: boolean   // désactive toutes les options du groupe
}

type SelectItem<V> = SelectOption<V> | SelectGroup<V>
```

## Groupes d'options

Comme `<optgroup>` dans un `<select>` natif, un élément `{ label, options }` affiche ses options sous un intitulé. Groupes et options isolées peuvent se mélanger. `disabled` sur un groupe désactive toutes ses options.

```vue
<SocleSelect
  v-model="country"
  label="Pays"
  :options="[
    { value: 'fr', label: 'France' },
    { label: 'Afrique', options: [
      { value: 'ma', label: 'Maroc' },
      { value: 'sn', label: 'Sénégal' },
    ] },
    { label: 'Asie (bientôt)', disabled: true, options: [{ value: 'jp', label: 'Japon' }] },
  ]"
/>
```

Les intitulés ne se sélectionnent pas : la navigation au clavier (flèches, `Début` / `Fin`, recherche) passe d'une option à l'autre, d'un groupe au suivant. Le bouton affiche le libellé de l'option seul, sans son groupe. Pour les technologies d'assistance, chaque groupe est un `role="group"` nommé par son intitulé, selon le motif [Listbox with Grouped Options](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-grouped/) de l'APG.

## v-model

- **Valeur** : `T | null`, où `T` est le type des `value` (`string` ou `number`). Le composant est générique : le type est déduit des options.

## Slots

| Slot | Props | Description |
| --- | --- | --- |
| `prefix` | `{ option }` | Contenu affiché dans le bouton, avant le libellé (icône…). `option` est l'option choisie, ou `null`. Le slot est dans un `<button>` : pas de lien ni de bouton à l'intérieur. |
| `option` | `{ option, selected }` | Rendu personnalisé d'une option dans la liste. |

```vue
<SocleSelect v-model="user" :options="users">
  <template #option="{ option }">
    <span class="truncate">{{ option.label }}</span>
    <span class="text-xs opacity-70">#{{ option.value }}</span>
  </template>
</SocleSelect>
```

```vue
<SocleSelect v-model="priority" label="Priorité" :options="priorities">
  <template #prefix="{ option }">
    <FlagIcon :priority="option?.value" class="size-4" aria-hidden="true" />
  </template>
</SocleSelect>
```

## Clavier

| Touche | Action |
| --- | --- |
| `↓` / `↑` | Ouvre la liste, puis passe à l'option suivante / précédente. |
| `Début` / `Fin` | Première / dernière option. |
| `Entrée` / `Espace` | Ouvre la liste, puis choisit l'option active. |
| `Échap` | Ferme la liste. |
| `Tab` | Ferme la liste et passe au champ suivant. |
| Lettres | Recherche au clavier : ouvre la liste et va à l'option qui commence par le texte tapé (« new y » → « New York »). Retaper la même lettre passe d'une option en « b » à la suivante. |
