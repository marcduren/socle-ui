<script setup lang="ts">
import { computed, ref } from 'vue'
import { SocleDatePicker, SocleDialog, SocleInput, SocleSelect, useDialog } from 'socle-ui'
import { card, countries, form, maxBirthday } from '../shared'

const modalOpen = ref(false)
const panelOpen = ref(false)
const longOpen = ref(false)
const deletion = useDialog<boolean, string>()
const lastAction = ref('')

async function remove(order: string) {
  lastAction.value = (await deletion.open(order)) ? `${order} supprimée` : 'suppression annulée'
}

const model = computed(() => JSON.stringify({ name: form.name, country: form.country, birthday: form.birthday }, null, 2))
</script>

<template>
  <section :class="card">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="socle-button-primary" @click="modalOpen = true">Boîte modale</button>
      <button type="button" class="socle-button" @click="panelOpen = !panelOpen">
        {{ panelOpen ? 'Fermer' : 'Ouvrir' }} le panneau non modal
      </button>
      <button type="button" class="socle-button" @click="remove('CMD-1042')">Confirmation</button>
      <button type="button" class="socle-button" @click="longOpen = true">Contenu long</button>
      <span v-if="lastAction" class="text-sm text-socle-text-muted">Dernière réponse : <strong>{{ lastAction }}</strong></span>
    </div>

    <div class="mt-6 max-w-sm">
      <SocleInput
        v-model.trim="form.name"
        label="Nom"
        hint="Le panneau non modal laisse la page utilisable : modifiez ce champ pendant qu'il est ouvert."
      />
    </div>
  </section>

  <SocleDialog v-model="modalOpen" title="Modifier le profil" width="32rem">
    <div class="grid gap-4">
      <p class="text-sm text-socle-text-muted">
        Le focus reste dans la boîte ; Échap ou un clic sur le fond la ferment. Les listes et le calendrier
        s'ouvrent par-dessus, dans le top layer.
      </p>
      <SocleInput v-model.trim="form.name" label="Nom" />
      <SocleSelect v-model="form.country" label="Pays" :options="countries" />
      <SocleDatePicker v-model="form.birthday" label="Date de naissance" :max="maxBirthday" />
    </div>
    <template #footer>
      <button type="button" class="socle-button" @click="modalOpen = false">Annuler</button>
      <button type="button" class="socle-button-primary" @click="modalOpen = false">Enregistrer</button>
    </template>
  </SocleDialog>

  <SocleDialog v-model="panelOpen" :modal="false" width="20rem">
    <template #title>
      <span class="flex items-center gap-2">
        <span class="size-2 rounded-full bg-socle-accent" aria-hidden="true" />
        Panneau non modal
      </span>
    </template>
    <p class="text-sm text-socle-text-muted">
      La page reste utilisable : les valeurs ci-dessous suivent la saisie en direct.
    </p>
    <pre class="mt-3 overflow-x-auto rounded-socle bg-socle-surface-hover p-2 text-xs">{{ model }}</pre>
  </SocleDialog>

  <SocleDialog v-model="deletion.isOpen" title="Supprimer la commande ?" :close-on-backdrop="false" width="24rem">
    <p class="text-sm text-socle-text-muted">La commande {{ deletion.data }} sera supprimée définitivement. Un clic sur le fond ne ferme pas cette boîte.</p>
    <template #footer>
      <button type="button" class="socle-button" @click="deletion.close()">Annuler</button>
      <button type="button" class="socle-button-danger" @click="deletion.close(true)">Supprimer</button>
    </template>
  </SocleDialog>

  <SocleDialog v-model="longOpen" title="Conditions générales" max-height="24rem">
    <p class="text-sm text-socle-text-muted">
      <code>max-height="24rem"</code> : au-delà, seul le contenu défile ; le titre et le pied restent visibles.
    </p>
    <p v-for="n in 12" :key="n" class="mt-3 text-sm">
      Article {{ n }}. Le présent article précise les modalités d'utilisation du service et les engagements
      réciproques des parties, dans les limites prévues par la réglementation en vigueur.
    </p>
    <template #footer>
      <button type="button" class="socle-button-primary" @click="longOpen = false">J'ai lu</button>
    </template>
  </SocleDialog>
</template>
