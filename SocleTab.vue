<!--
  SocleTab.vue
  Un onglet de SocleTabs : son libellé, son état et le contenu de son panneau.
  Prérequis : Vue >= 3.5, Tailwind CSS v4.

  <SocleTabs v-model="tab" aria-label="Fiche client">
    <SocleTab value="general" label="Général">…</SocleTab>
    <SocleTab value="orders">
      <template #label="{ selected }">Commandes <Badge :active="selected" /></template>
      …
    </SocleTab>
  </SocleTabs>

  - Slot par défaut : contenu du panneau. Slot `label` : rendu personnalisé du libellé.
  - class et autres attributs : posés sur le bouton de l'onglet (pas sur le panneau).
  - Balise déclarative : SocleTabs lit ses props et ses slots, et rend lui-même le bouton et le
    panneau. Elle doit donc être écrite directement dans son slot (v-if, v-for et <template>
    acceptés), et non à l'intérieur d'un autre composant.
-->
<script setup lang="ts">
import { warn } from 'vue'

defineOptions({ inheritAttrs: false })

defineProps<{
  /** Valeur de l'onglet dans le v-model de SocleTabs ; unique parmi ses onglets. */
  value: string | number
  /** Libellé de l'onglet (ou slot `label`). */
  label?: string
  disabled?: boolean
}>()

defineSlots<{
  /** Contenu du panneau. */
  default?(props: { selected: boolean }): unknown
  /** Rendu personnalisé du libellé. */
  label?(props: { selected: boolean }): unknown
}>()

// Jamais monté par SocleTabs : arriver ici signifie que la balise est mal placée.
warn('SocleTab doit être placé directement dans le slot de SocleTabs.')
</script>

<template><!-- Rendu par SocleTabs --></template>
