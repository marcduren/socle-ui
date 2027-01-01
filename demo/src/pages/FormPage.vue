<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  SocleCheckbox,
  SocleDatePicker,
  SocleField,
  SocleInput,
  SocleSelect,
  email,
  required,
  useFormValidation,
} from 'socle-ui'
import {
  card,
  channels,
  countries,
  emptyForm,
  form,
  maxBirthday,
  maxDelivery,
  minDelivery,
  priorities,
} from '../shared'

const disabled = ref(false)
const submitted = ref<Record<string, string> | null>(null)

const { errors, validate, clearErrors, focusFirstError } = useFormValidation(form, {
  name: [required('Le nom est obligatoire.')],
  email: [required("L'e-mail est obligatoire."), email()],
  quantity: [(v) => (typeof v === 'number' && v >= 1) || 'Indiquez une quantité d’au moins 1.'],
  country: [required('Choisissez un pays.')],
  delivery: [required('Choisissez une date de livraison.')],
  terms: [required('Acceptez les conditions pour continuer.')],
})

/** Envoi « classique » : on montre ce que le navigateur enverrait (champs cachés compris). */
function onSubmit(e: SubmitEvent) {
  submitted.value = null
  if (!validate()) return focusFirstError(e.target as HTMLFormElement)
  const data = new FormData(e.target as HTMLFormElement)
  submitted.value = Object.fromEntries([...new Set(data.keys())].map((k) => [k, data.getAll(k).join(', ')]))
}

function reset() {
  Object.assign(form, emptyForm())
  clearErrors()
  submitted.value = null
}

const model = computed(() => JSON.stringify(form, null, 2))
</script>

<template>
  <section :class="card">
    <div class="mb-6 flex justify-end">
      <SocleCheckbox v-model="disabled" label="Tout désactiver" />
    </div>

    <div class="grid gap-8 xl:grid-cols-[1fr_18rem]">
      <form novalidate class="grid gap-x-6 gap-y-5 sm:grid-cols-2" @submit.prevent="onSubmit">
        <SocleInput
          v-model.trim="form.name"
          label="Nom"
          name="name"
          autocomplete="name"
          :error="errors.name"
          :disabled="disabled"
          required
        />

        <SocleInput
          v-model.trim="form.email"
          label="E-mail"
          type="email"
          name="email"
          placeholder="nom@exemple.fr"
          autocomplete="email"
          hint="Pour le suivi de la commande."
          :error="errors.email"
          :disabled="disabled"
          required
        >
          <template #prefix>
            <svg class="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
              <path d="m3 5.5 7 5 7-5" />
            </svg>
          </template>
        </SocleInput>

        <SocleInput
          v-model.number="form.quantity"
          label="Quantité"
          type="number"
          name="quantity"
          min="1"
          step="1"
          :error="errors.quantity"
          :disabled="disabled"
          required
        >
          <template #suffix>pièces</template>
        </SocleInput>

        <SocleInput model-value="CMD-2026-0042" label="Référence" readonly hint="Lecture seule." />

        <SocleSelect
          v-model="form.country"
          label="Pays"
          name="country"
          :options="countries"
          hint="Le Luxembourg et l'Asie ne sont pas encore desservis."
          :error="errors.country"
          :disabled="disabled"
          required
        />

        <SocleSelect
          v-model="form.priority"
          label="Priorité"
          name="priority"
          placeholder="Normale par défaut"
          :options="priorities"
          :disabled="disabled"
        >
          <template #prefix="{ option }">
            <svg class="size-4" :class="option && option.value >= 3 ? 'text-amber-500' : ''" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4.5 17.5v-14" />
              <path d="M4.5 3.5h10l-2 3.5 2 3.5h-10" />
            </svg>
          </template>
          <template #option="{ option, selected }">
            <span class="truncate">{{ option.label }}</span>
            <span class="flex gap-0.5" :class="selected ? 'text-socle-on-accent' : 'text-amber-500'" aria-hidden="true">
              <span v-for="n in option.value" :key="n">●</span>
            </span>
          </template>
        </SocleSelect>

        <SocleDatePicker
          v-model="form.delivery"
          label="Date de livraison"
          name="delivery"
          :min="minDelivery"
          :max="maxDelivery"
          hint="De demain à dans trois mois."
          :error="errors.delivery"
          :disabled="disabled"
          required
        />

        <SocleDatePicker
          v-model="form.birthday"
          label="Date de naissance"
          name="birthday"
          :max="maxBirthday"
          hint="Cliquez sur le mois pour choisir l'année."
          :disabled="disabled"
        />

        <SocleField
          v-slot="{ describedBy }"
          control-id="comment"
          label="Commentaire"
          hint="SocleField habille ici un <textarea> natif."
          class="sm:col-span-2"
        >
          <textarea
            id="comment"
            v-model="form.comment"
            name="comment"
            rows="3"
            :disabled="disabled"
            :aria-describedby="describedBy"
            class="socle-field-box block w-full bg-socle-surface py-2 outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </SocleField>

        <fieldset class="sm:col-span-2">
          <legend class="mb-1.5 text-sm font-medium text-socle-text-muted">Notifications</legend>
          <div class="flex flex-wrap gap-x-6 gap-y-2">
            <SocleCheckbox
              :model-value="form.channels.length === channels.length"
              :indeterminate="form.channels.length > 0 && form.channels.length < channels.length"
              label="Toutes"
              :disabled="disabled"
              @update:model-value="(v) => (form.channels = v ? [...channels] : [])"
            />
            <SocleCheckbox
              v-for="c in channels"
              :key="c"
              v-model="form.channels"
              :value="c"
              :label="c"
              name="channels"
              :disabled="disabled"
            />
          </div>
        </fieldset>

        <SocleCheckbox
          v-model="form.terms"
          label="J'accepte les conditions générales"
          name="terms"
          value="oui"
          hint="Obligatoire pour envoyer la commande."
          :error="errors.terms"
          :disabled="disabled"
          class="sm:col-span-2"
          required
        />

        <div class="flex gap-2 sm:col-span-2">
          <button type="submit" class="socle-button-primary">Envoyer</button>
          <button type="button" class="socle-button" @click="reset">Réinitialiser</button>
        </div>
      </form>

      <aside class="space-y-4 text-sm">
        <div>
          <h2 class="mb-1.5 font-medium text-socle-text-muted">v-model</h2>
          <pre class="overflow-x-auto rounded-socle bg-slate-900 p-3 text-xs text-slate-100 ring-1 ring-socle-border-subtle">{{ model }}</pre>
        </div>
        <div v-if="submitted">
          <h2 class="mb-1.5 font-medium text-socle-text-muted">Données envoyées (FormData)</h2>
          <pre class="overflow-x-auto rounded-socle bg-[color-mix(in_oklab,var(--socle-color-accent)_30%,black)] p-3 text-xs text-white">{{ JSON.stringify(submitted, null, 2) }}</pre>
        </div>
      </aside>
    </div>
  </section>
</template>
