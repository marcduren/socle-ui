[← Retour au README](../README.md)

# SocleCheckbox

Case à cocher, basée sur un `<input type="checkbox">` natif, avec son libellé à côté.

```vue
<SocleCheckbox
  v-model="form.terms"
  label="J'accepte les conditions"
  name="terms"
  :error="errors.terms"
  required
/>
```

## Props

En plus des [props communes](../README.md#champs-de-formulaire) :

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `value` | `unknown` | | Valeur de la case dans un groupe. C'est aussi la valeur envoyée par un formulaire classique (`on` si elle est absente). |
| `indeterminate` | `boolean` | `false` | État mixte. Purement visuel : il ne change ni le v-model ni la valeur envoyée. |

Contrairement aux autres champs, `required` pose l'attribut natif `required` et non `aria-required`, que la case native rend inutile.

## v-model

- **Booléen** : la case est cochée ou non.
- **Tableau** : les `value` des cases cochées. Le tableau est remplacé à chaque changement, pas modifié sur place.

## Attributs transmis

Tout attribut non déclaré est transmis à l'`<input>` lui-même : `id`, `aria-label`, `@change`… Seuls `class` et `style` vont sur le conteneur. Sans libellé visible (dans un tableau, par exemple), passez un `aria-label`.

## Slots

| Slot | Description |
| --- | --- |
| *(défaut)* | Libellé riche, à la place de la prop `label`. |

```vue
<SocleCheckbox v-model="form.terms" required>
  J'accepte les <a href="/conditions" class="underline">conditions générales</a>
</SocleCheckbox>
```

## Groupe de cases

Les cases partagent le même v-model, un tableau. Placez-les dans un `<fieldset>`, dont la `<legend>` est annoncée par les lecteurs d'écran :

```vue
<fieldset>
  <legend>Notifications</legend>
  <SocleCheckbox
    :model-value="channels.length === all.length"
    :indeterminate="channels.length > 0 && channels.length < all.length"
    label="Toutes"
    @update:model-value="(v) => (channels = v ? [...all] : [])"
  />
  <SocleCheckbox v-for="c in all" :key="c" v-model="channels" :value="c" :label="c" />
</fieldset>
```

`required` s'applique à une case, pas au groupe : ne le posez pas sur les cases d'un groupe.

## Validation

Avec [`useFormValidation`](useFormValidation.md), la règle `required()` refuse `false` (case à accepter) et un tableau vide (au moins un choix). `focusFirstError()` donne le focus à la case en erreur.

## Clavier

`Espace` coche ou décoche la case, comportement natif du navigateur.
