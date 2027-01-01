/*
  useDialog.ts
  Ouvre une SocleDialog et attend sa réponse : `open()` renvoie une promesse, résolue à la fermeture.
  Prérequis : Vue >= 3.5.

  const deletion = useDialog<boolean, Order>()

  async function remove(order: Order) {
    if (await deletion.open(order)) await api.delete(order.id)
  }

  <SocleDialog v-model="deletion.isOpen" title="Supprimer la commande ?">
    <p>La commande {{ deletion.data?.number }} sera supprimée.</p>
    <template #footer>
      <button class="socle-button" @click="deletion.close()">Annuler</button>
      <button class="socle-button-danger" @click="deletion.close(true)">Supprimer</button>
    </template>
  </SocleDialog>

  - Réponse    : la valeur passée à `close(réponse)`. Toute autre fermeture (✕, Échap, clic sur le fond,
                 `close()` sans argument, démontage du composant) donne `undefined`. La promesse n'est jamais rejetée.
  - Données    : la valeur passée à `open(données)`, lisible dans `data`. Elle est gardée après la fermeture,
                 pour que le contenu ne se vide pas pendant l'animation.
  - Ne pas déstructurer `isOpen` ni `data` : l'objet renvoyé est `reactive`, ils perdraient leur réactivité.
*/
import { computed, onScopeDispose, reactive, ref, shallowRef } from 'vue'

export interface DialogController<R = void, D = void> {
  /** Boîte ouverte ou fermée, à passer au `v-model` de SocleDialog. */
  isOpen: boolean
  /** Données passées au dernier `open()`. */
  readonly data: D | undefined
  /** Ouvre la boîte ; la promesse donne la réponse, ou `undefined` si la boîte est fermée sans réponse. */
  open: (...args: undefined extends D ? [data?: D] : [data: D]) => Promise<R | undefined>
  /** Ferme la boîte, avec ou sans réponse. */
  close: (result?: R) => void
}

/** `R` : type de la réponse ; `D` : type des données passées à `open()`. */
export function useDialog<R = void, D = void>(): DialogController<R, D> {
  const opened = ref(false)
  const data = shallowRef<D>()
  /** Résout la promesse du `open()` en cours. */
  let resolve: ((result?: R) => void) | undefined

  function settle(result?: R) {
    resolve?.(result)
    resolve = undefined
  }

  function open(value?: D) {
    settle() // déjà ouverte : l'appel précédent reste sans réponse, le nouveau prend sa place
    data.value = value
    opened.value = true
    return new Promise<R | undefined>((r) => (resolve = r))
  }

  function close(result?: R) {
    opened.value = false
    settle(result)
  }

  // SocleDialog écrit `false` dans le v-model quand l'utilisateur la ferme : c'est une fermeture sans réponse.
  const isOpen = computed({
    get: () => opened.value,
    set: (v) => (v ? (opened.value = true) : close()),
  })

  // Composant démonté boîte ouverte : ne pas laisser l'appelant attendre indéfiniment.
  onScopeDispose(() => close(), true)

  return reactive({ isOpen, data, open, close }) as DialogController<R, D>
}
