[← Retour au README](../README.md)

# useDialog

Composable qui ouvre une [`SocleDialog`](SocleDialog.md) et attend sa réponse. `open()` renvoie une promesse, résolue à la fermeture de la boîte : la suite de l'action s'écrit au même endroit que son déclenchement.

```vue
<script setup lang="ts">
import { SocleDialog, useDialog } from 'socle-ui'

interface Order { id: number; number: string }

const deletion = useDialog<boolean, Order>()

async function remove(order: Order) {
  if (await deletion.open(order)) {
    // … suppression
  }
}
</script>

<template>
  <SocleDialog v-model="deletion.isOpen" title="Supprimer la commande ?">
    <p>La commande {{ deletion.data?.number }} sera supprimée.</p>
    <template #footer>
      <button type="button" class="socle-button" @click="deletion.close()">Annuler</button>
      <button type="button" class="socle-button-danger" @click="deletion.close(true)">Supprimer</button>
    </template>
  </SocleDialog>
</template>
```

Pour une boîte dont on n'attend rien, un simple `ref<boolean>` passé au `v-model` suffit.

## Types

`useDialog<R, D>()` ne prend pas d'argument, seulement deux types facultatifs :

| Type | Défaut | Description |
| --- | --- | --- |
| `R` | `void` | Réponse passée à `close()` et donnée par la promesse. |
| `D` | `void` | Données passées à `open()`. Si `D` est précisé, l'argument de `open()` est obligatoire, sauf si `D` accepte `undefined`. |

## Valeur renvoyée

| Propriété | Description |
| --- | --- |
| `isOpen` | `boolean`, à passer au `v-model` de `SocleDialog`. |
| `data` | Données du dernier `open()`, `undefined` avant la première ouverture. |
| `open(données?)` | Ouvre la boîte et renvoie une `Promise<R \| undefined>`. |
| `close(réponse?)` | Ferme la boîte et résout la promesse avec la réponse. |

L'objet renvoyé est `reactive` : utilisez `deletion.isOpen` et `deletion.data` sans les déstructurer, sinon ils perdent leur réactivité.

## Fonctionnement

- **Fermeture sans réponse** : le bouton ✕, `Échap`, un clic sur le fond, `<form method="dialog">` et `close()` sans argument donnent `undefined`. La promesse n'est jamais rejetée.
- **Démontage** : si le composant est démonté boîte ouverte, la promesse donne `undefined`.
- **Ouverture d'une boîte déjà ouverte** : la promesse précédente donne `undefined`, et la boîte affiche les nouvelles données.
- **Données conservées** : `data` garde sa valeur après la fermeture, pour que le contenu ne se vide pas pendant l'animation.

## Types exportés

`DialogController<R, D>`, le type de l'objet renvoyé.
