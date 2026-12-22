[← Retour au README](../README.md)

# useFormValidation

Composable de validation d'un formulaire. Les champs Socle affichent l'erreur qu'on leur passe dans `error`, et `useFormValidation` la calcule à partir de règles par champ.

```vue
<script setup lang="ts">
import { reactive } from 'vue'
import { SocleInput, email, required, useFormValidation } from 'socle-ui'

const form = reactive({ name: '', email: '', quantity: 1 })

const { errors, validate, clearErrors, focusFirstError } = useFormValidation(form, {
  name: [required('Le nom est obligatoire.')],
  email: [required("L'e-mail est obligatoire."), email()],
  quantity: [(v) => (typeof v === 'number' && v >= 1) || 'Indiquez une quantité d’au moins 1.'],
})

function onSubmit(e: SubmitEvent) {
  if (!validate()) return focusFirstError(e.target as HTMLFormElement)
  // … envoi
}
</script>

<template>
  <form novalidate @submit.prevent="onSubmit">
    <SocleInput v-model.trim="form.name" label="Nom" :error="errors.name" required />
    <SocleInput v-model.trim="form.email" label="E-mail" type="email" :error="errors.email" required />
    …
  </form>
</template>
```

`novalidate` désactive les bulles de validation du navigateur, qui feraient doublon avec les messages des champs.

## Paramètres

`useFormValidation(values, rules, options?)`

| Paramètre | Type | Description |
| --- | --- | --- |
| `values` | `T`, `Ref<T>` ou getter | Les valeurs du formulaire, en général un objet `reactive`. |
| `rules` | `ValidationRules<T>` | Pour chaque champ à valider, un tableau de règles. Les champs sans règle sont ignorés. |
| `options.revalidate` | `boolean` | Par défaut `true` : un champ déjà validé est revalidé à chaque changement de sa valeur. |

## Valeur renvoyée

| Propriété | Description |
| --- | --- |
| `errors` | Objet réactif `{ [champ]: message }`, à passer à la prop `error` des champs. Un champ valide n'y figure pas. |
| `validate()` | Valide tous les champs, met à jour `errors` et renvoie `true` si le formulaire est valide. |
| `validateField(champ)` | Valide un seul champ (au `blur`, par exemple) et renvoie `true` s'il est valide. |
| `clearErrors(champ?)` | Efface l'erreur d'un champ, ou toutes les erreurs sans argument. La revalidation de ces champs s'arrête jusqu'à la prochaine validation. |
| `focusFirstError(conteneur?)` | Donne le focus au premier élément `aria-invalid="true"` du conteneur (le formulaire), ou du document, après la mise à jour du DOM. Si cet élément est un cadre non focalisable (`role="group"`, comme `SocleTimeInput` de socle-ui-extra), le focus va au premier contrôle focalisable qu'il contient. Asynchrone. |

## Règles

Une règle est une fonction `(valeur, valeurs) => string | boolean | null | undefined`. Elle renvoie un message (chaîne non vide) quand la valeur est invalide, et n'importe quoi d'autre sinon. La forme la plus courte est `(v) => condition || 'message'`.

Les règles d'un champ s'exécutent dans l'ordre : la première en échec donne le message. Le second argument donne accès aux autres champs :

```ts
useFormValidation(form, {
  password: [required(), minLength(12)],
  confirm: [(v, all) => v === all.password || 'Les mots de passe ne correspondent pas.'],
})
```

La revalidation ne suit que la valeur du champ lui-même : quand `password` change, appelez `validateField('confirm')` si `confirm` doit être revérifié tout de suite.

### Règles fournies

Toutes acceptent un message en dernier argument, qui remplace le message français par défaut. Sauf `required`, elles acceptent une valeur vide (`null`, `undefined`, texte vide ou blanc, tableau vide) : combinez-les avec `required` pour un champ obligatoire.

| Règle | Refuse |
| --- | --- |
| `required(message?)` | Une valeur vide, ou `false` (case à cocher à accepter). |
| `email(message?)` | Un texte qui n'a pas la forme `x@y.z`. |
| `pattern(regex, message?)` | Un texte qui ne correspond pas à `regex`. |
| `minLength(n, message?)` / `maxLength(n, message?)` | Un texte ou un tableau plus court / plus long que `n`. |
| `min(n, message?)` / `max(n, message?)` | Un nombre inférieur / supérieur à `n`, ou un texte non numérique. |

## Accessibilité

- Le message s'affiche dans la zone `aria-live="polite"` du champ et le champ reçoit `aria-invalid`.
- Après un envoi refusé, `focusFirstError()` place le focus sur le premier champ en erreur. Le lecteur d'écran annonce alors son libellé et son message, ce qui évite de devoir chercher l'erreur dans la page.
- La revalidation fait disparaître l'erreur dès qu'elle est corrigée. Avant le premier envoi, aucune erreur ne s'affiche pendant la saisie.

## Types exportés

`ValidationRule<V, T>`, `ValidationRules<T>`, `ValidationErrors<T>`, `FormValidationOptions`.
