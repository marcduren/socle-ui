<script setup lang="ts">
import { ref } from 'vue'
import { SocleInput, SocleSelect, SocleTabs, type TabItem } from 'socle-ui'
import { card, countries, form } from '../shared'

const tabs: TabItem<string>[] = [
  { value: 'general', label: 'Général' },
  // class : posée sur le bouton de l'onglet ; demo-accent-* y redéfinit l'accent (voir style.css).
  { value: 'delivery', label: 'Livraison', class: 'demo-accent-amber' },
  { value: 'billing', label: 'Facturation', class: 'demo-accent-indigo' },
  { value: 'archive', label: 'Archives', disabled: true, class: 'demo-accent-rose' },
]
const tab = ref<string | null>(null)
const parcels = 2

const settingsTabs: TabItem<string>[] = [
  { value: 'profile', label: 'Profil' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'security', label: 'Sécurité' },
]
const settingsTab = ref<string | null>('notifications')
</script>

<template>
  <div class="grid gap-6 xl:grid-cols-2">
    <section :class="card">
      <h2 id="tabs-order" class="mb-4 font-medium text-socle-text-muted">Horizontal, activation automatique</h2>
      <SocleTabs v-model="tab" :tabs="tabs" aria-labelledby="tabs-order" class="demo-tinted-tabs">
        <!-- Rendu personnalisé de certains onglets seulement : les autres gardent leur libellé. -->
        <template #tab="{ tab: t, selected }">
          <span v-if="t.value === 'delivery'" class="flex items-center gap-2">
            {{ t.label }}
            <span
              class="min-w-5 rounded-full px-1.5 text-xs leading-5 tabular-nums"
              :class="selected ? 'bg-socle-accent text-socle-on-accent' : 'bg-socle-border-subtle text-socle-text-muted'"
            >
              {{ parcels }}<span class="sr-only"> colis</span>
            </span>
          </span>
          <span v-else-if="t.value === 'archive'" class="flex items-center gap-1.5">
            <svg class="size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4.5" y="9" width="11" height="8" rx="1.5" />
              <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
            </svg>
            {{ t.label }}
          </span>
          <template v-else>{{ t.label }}</template>
        </template>
        <template #general>
          <div class="grid gap-4">
            <SocleInput v-model.trim="form.name" label="Nom" hint="Changez d'onglet : la saisie est conservée." />
            <SocleSelect v-model="form.country" label="Pays" :options="countries" />
          </div>
        </template>
        <template #delivery>
          <p class="text-sm text-socle-text-muted">Transporteur : Colissimo, livraison en 48 h ouvrées.</p>
        </template>
        <template #billing>
          <p class="text-sm text-socle-text-muted">Facture envoyée par e-mail à la validation de la commande.</p>
        </template>
      </SocleTabs>
      <p class="mt-4 text-sm text-socle-text-muted">v-model : <code>{{ JSON.stringify(tab) }}</code></p>
    </section>

    <section :class="card">
      <h2 id="tabs-settings" class="mb-4 font-medium text-socle-text-muted">Vertical, activation manuelle, lazy</h2>
      <SocleTabs
        v-model="settingsTab"
        :tabs="settingsTabs"
        orientation="vertical"
        activation="manual"
        lazy
        aria-labelledby="tabs-settings"
      >
        <template #tab="{ tab: t, selected }">
          <span class="flex items-center gap-2">
            <span class="size-1.5 rounded-full" :class="selected ? 'bg-socle-accent' : 'bg-socle-border'" aria-hidden="true" />
            {{ t.label }}
          </span>
        </template>
        <template #default="{ tab: t }">
          <h3 class="font-medium">{{ t.label }}</h3>
          <p class="mt-1 text-sm text-socle-text-muted">
            Les flèches déplacent le focus, Entrée / Espace sélectionnent. Chaque panneau n'est rendu qu'à sa
            première sélection (<code>lazy</code>).
          </p>
        </template>
      </SocleTabs>
    </section>
  </div>
</template>
