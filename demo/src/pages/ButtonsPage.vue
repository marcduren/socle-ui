<script setup lang="ts">
import { computed, ref } from 'vue'
import { SocleSelect, type SelectOption } from 'socle-ui'
import { card } from '../shared'

/* ---------- Arrondi : --socle-button-radius posé sur la zone d'exemple ---------- */
const radiusOptions: SelectOption<string>[] = [
  { value: '', label: 'Par défaut (--socle-radius × 0,75)' },
  { value: '0', label: 'Carré (0)' },
  { value: '0.25rem', label: 'Léger (0.25rem)' },
  { value: '9999px', label: 'Pilule (9999px)' },
]
/** '' = pas de token : les boutons suivent --socle-radius. */
const buttonRadius = ref('9999px')
const radiusStyle = computed(() => (buttonRadius.value ? { '--socle-button-radius': buttonRadius.value } : {}))
const radiusCss = computed(() =>
  buttonRadius.value
    ? `:root {\n  --socle-button-radius: ${buttonRadius.value};\n}`
    : '/* Pas de --socle-button-radius :\n   les boutons suivent --socle-radius × 0,75 */',
)

/* ---------- aria-disabled : le bouton reste focalisable, le clic est bloqué par l'appelant ---------- */
const saving = ref(false)
const clicks = ref(0)
function save() {
  if (saving.value) return
  clicks.value++
  saving.value = true
  setTimeout(() => (saving.value = false), 1500)
}

const code = 'overflow-x-auto rounded-socle bg-slate-900 p-3 text-xs text-slate-100 ring-1 ring-socle-border-subtle'
const title = 'mb-4 font-medium text-socle-text-muted'
const note = 'mt-4 text-sm text-socle-text-muted'
</script>

<template>
  <div class="grid gap-6 xl:grid-cols-2">
    <!-- ===================== Variantes ===================== -->
    <section :class="card">
      <h2 :class="title">Variantes</h2>
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" class="socle-button">Standard</button>
        <button type="button" class="socle-button-primary">Principal</button>
        <button type="button" class="socle-button-danger">Danger</button>
        <button type="button" class="socle-button-link">Lien</button>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" class="socle-button" disabled>Standard</button>
        <button type="button" class="socle-button-primary" disabled>Principal</button>
        <button type="button" class="socle-button-danger" disabled>Danger</button>
        <button type="button" class="socle-button-link" disabled>Lien</button>
      </div>
      <p :class="note">
        Deuxième ligne : <code>disabled</code>. Passez au clavier (Tab) pour voir l'anneau de focus, rouge sur le bouton danger.
      </p>
      <pre :class="[code, 'mt-4']">{{ `<button type="button" class="socle-button">Standard</button>
<button type="submit" class="socle-button-primary">Principal</button>
<button type="button" class="socle-button-danger">Danger</button>
<button type="button" class="socle-button-link">Lien</button>` }}</pre>
    </section>

    <!-- ===================== Icônes ===================== -->
    <section :class="card">
      <h2 :class="title">Avec une icône</h2>
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" class="socle-button-primary">
          <svg class="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
            <path d="M10 4.5v11 M4.5 10h11" />
          </svg>
          Nouvelle commande
        </button>
        <button type="button" class="socle-button">
          <svg class="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 3.5v9 M6.5 9l3.5 3.5L13.5 9 M4.5 15.5h11" />
          </svg>
          Exporter
        </button>
        <button type="button" class="socle-button-danger">
          <svg class="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4.5 6h11 M8 6V4.5h4V6 M6 6l.75 9.5h6.5L14 6" />
          </svg>
          Supprimer
        </button>
        <button type="button" class="socle-button px-2" aria-label="Paramètres">
          <svg class="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
            <path d="M4 6.5h12 M4 13.5h12" />
            <circle cx="7.5" cy="6.5" r="1.75" fill="var(--socle-color-surface)" />
            <circle cx="12.5" cy="13.5" r="1.75" fill="var(--socle-color-surface)" />
          </svg>
        </button>
      </div>
      <p :class="note">
        Le bouton est en <code>inline-flex</code> avec un <code>gap</code> : l'icône se place à côté du texte, sans marge à
        ajouter. Un bouton sans texte reçoit un <code>aria-label</code> (dernier exemple, avec <code>px-2</code>).
      </p>
    </section>

    <!-- ===================== Tailles ===================== -->
    <section :class="card">
      <h2 :class="title">Tailles et largeur</h2>
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" class="socle-button-primary px-2 py-1 text-xs">Petit</button>
        <button type="button" class="socle-button-primary">Normal</button>
        <button type="button" class="socle-button-primary px-4 py-2 text-base">Grand</button>
      </div>
      <button type="button" class="socle-button mt-3 w-full">Pleine largeur</button>
      <p :class="note">
        Taille et espacement se règlent avec des utilitaires Tailwind, émis après ceux de Socle : ils l'emportent.
      </p>
      <pre :class="[code, 'mt-4']">{{ `<button class="socle-button-primary px-2 py-1 text-xs">Petit</button>
<button class="socle-button-primary px-4 py-2 text-base">Grand</button>
<button class="socle-button w-full">Pleine largeur</button>` }}</pre>
    </section>

    <!-- ===================== Arrondi ===================== -->
    <section :class="card">
      <h2 :class="title">Arrondi : <code class="font-normal">--socle-button-radius</code></h2>
      <SocleSelect v-model="buttonRadius" label="Arrondi des boutons" :options="radiusOptions" />
      <div class="mt-4 flex flex-wrap items-center gap-3" :style="radiusStyle">
        <button type="button" class="socle-button">Annuler</button>
        <button type="button" class="socle-button-primary">Enregistrer</button>
        <button type="button" class="socle-button-danger">Supprimer</button>
      </div>
      <p :class="note">
        Le token est posé ici sur la zone des boutons ; dans un projet, sur <code>:root</code>. Sans lui, les boutons
        suivent le réglage « Arrondi » de la barre latérale. Pour un seul bouton, <code>rounded-full</code> suffit.
      </p>
      <pre :class="[code, 'mt-4']">{{ radiusCss }}</pre>
    </section>

    <!-- ===================== aria-disabled ===================== -->
    <section :class="card">
      <h2 :class="title"><code class="font-normal">aria-disabled</code> : désactivé mais focalisable</h2>
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" class="socle-button-primary" :aria-disabled="saving ? 'true' : undefined" @click="save">
          <svg
            v-if="saving"
            class="size-4 animate-spin motion-reduce:animate-none"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M10 3.5a6.5 6.5 0 1 1-6.5 6.5" />
          </svg>
          {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
        </button>
        <span class="text-sm text-socle-text-muted" aria-live="polite">Clics pris en compte : {{ clicks }}</span>
      </div>
      <p :class="note">
        Pendant l'enregistrement, le bouton garde le focus (un <code>disabled</code> le lui ferait perdre) et le lecteur
        d'écran l'annonce indisponible. Le style suit ; bloquer le clic reste à la charge de l'appelant.
      </p>
    </section>

    <!-- ===================== Barre d'actions ===================== -->
    <section :class="card">
      <h2 :class="title">Barre d'actions</h2>
      <div class="rounded-socle border border-socle-border-subtle">
        <p class="p-4 text-sm text-socle-text-muted">Supprimer la commande CMD-2026-0042 ? Cette action est définitive.</p>
        <div class="flex flex-wrap justify-end gap-2 border-t border-socle-border-subtle bg-socle-surface-muted px-4 py-3">
          <button type="button" class="socle-button-link mr-auto">Voir la commande</button>
          <button type="button" class="socle-button">Annuler</button>
          <button type="button" class="socle-button-danger">Supprimer</button>
        </div>
      </div>
      <p :class="note">
        Les variantes ont la même hauteur (les boutons pleins ont une bordure de la couleur de leur fond, le lien une
        bordure transparente) : elles s'alignent côte à côte.
      </p>
    </section>
  </div>
</template>
