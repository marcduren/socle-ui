<!--
  SocleCheckbox.vue
  Case à cocher : <input type="checkbox"> natif, coloré par `accent-color`, avec son libellé à côté.
  Prérequis : Vue >= 3.5 (useId, defineModel), Tailwind CSS v4 avec `@import "socle-ui/tailwind.css"`.

  <SocleCheckbox v-model="form.terms" label="J'accepte les conditions" :error="errors.terms" required />

  Groupe de cases : même v-model (un tableau), une `value` par case.
  <SocleCheckbox v-model="form.channels" value="email" label="E-mail" />
  <SocleCheckbox v-model="form.channels" value="sms" label="SMS" />

  - v-model       : booléen, ou tableau des `value` cochées, comme le v-model natif d'une case.
  - indeterminate : état mixte (« tout sélectionner » partiel). Purement visuel : ne change pas le v-model.
  - Attributs     : tout attribut non déclaré (id, aria-label, @change…) est transmis à l'<input>, pas au conteneur.
  - Slot défaut   : libellé riche (lien…), à la place de la prop `label`.
  - Erreur        : la prop `error` entoure la case, affiche le message (annoncé poliment) et pose aria-invalid.

-->
<script setup lang="ts" generic="T extends boolean | unknown[] | null">
import { computed, nextTick, ref, useAttrs, useId } from 'vue'
import SocleField from './SocleField.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  label?: string
  /** Valeur de la case dans un groupe (v-model tableau), et valeur envoyée par un formulaire classique. */
  value?: unknown
  /** État mixte, affiché à la place de la coche. */
  indeterminate?: boolean
  name?: string
  /** Texte d'aide sous la case (remplacé par `error` si présent). */
  hint?: string
  /** Message d'erreur : met la case en erreur. */
  error?: string
  disabled?: boolean
  required?: boolean
}>()

const model = defineModel<T>({ type: [Boolean, Array] as any, default: false as any })

defineSlots<{
  default?(): unknown
}>()

/* ---------- Identifiants ---------- */
const uid = useId()
// Un `id` passé en attribut est repris (utile pour un <label for> externe).
const attrs = useAttrs()
const inputId = computed(() => (attrs.id as string | undefined) ?? `${uid}-checkbox`)

/* ---------- État mixte ---------- */
const inputEl = ref<HTMLInputElement | null>(null)

/** Au clic, le navigateur retire lui-même l'état mixte : on le rétablit si la prop le demande toujours. */
async function onChange() {
  await nextTick()
  if (inputEl.value) inputEl.value.indeterminate = props.indeterminate
}
</script>

<template>
  <SocleField
    v-slot="{ describedBy }"
    :control-id="inputId"
    :hint="hint"
    :error="error"
    :class="['socle-checkbox', $attrs.class]"
    :style="$attrs.style as any"
  >
    <!-- Le libellé est à côté de la case : on n'utilise pas celui de SocleField, placé au-dessus. -->
    <div class="flex items-start gap-2 text-sm" :class="disabled && 'opacity-50'">
      <input
        v-bind="{ ...$attrs, class: undefined, style: undefined }"
        :id="inputId"
        ref="inputEl"
        v-model="model"
        type="checkbox"
        :value="value"
        :name="name"
        :indeterminate="indeterminate"
        :disabled="disabled"
        :required="required"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
        class="mt-0.5 size-4 shrink-0 cursor-pointer rounded-xs accent-socle-accent outline-none ring-offset-1 ring-offset-socle-surface focus-visible:ring-2 disabled:cursor-not-allowed"
        :class="error ? 'ring-1 ring-socle-danger' : 'ring-socle-accent/50'"
        @change="onChange"
      />
      <label
        v-if="label || $slots.default"
        :for="inputId"
        class="min-w-0 text-socle-text"
        :class="disabled ? 'cursor-not-allowed' : 'cursor-pointer'"
      >
        <slot>{{ label }}</slot>
        <span v-if="required" class="text-socle-danger" aria-hidden="true">&nbsp;*</span>
      </label>
    </div>
  </SocleField>
</template>
