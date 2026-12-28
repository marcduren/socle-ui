<!--
  SocleTabs.vue
  Onglets accessibles (motif WAI-ARIA « Tabs ») : role="tablist" / "tab" / "tabpanel",
  tabindex itinérant, navigation aux flèches, Début / Fin.
  Prérequis : Vue >= 3.5 (useId, generics), Tailwind CSS v4.

  <SocleTabs v-model="tab" aria-label="Fiche client">
    <SocleTab value="general" label="Général">…</SocleTab>
    <SocleTab value="orders" label="Commandes">…</SocleTab>
    <SocleTab value="archive" label="Archives" disabled>…</SocleTab>
  </SocleTabs>

  - Onglets : une balise SocleTab par onglet (voir SocleTab.vue), directement dans le slot ;
    v-if et v-for acceptés. L'ordre des balises est celui des onglets.
  - Panneaux masqués par `hidden="until-found"` : la recherche du navigateur (Ctrl+F) trouve aussi
    le texte des onglets masqués, et l'événement `beforematch` sélectionne l'onglet concerné.
  - activation : `auto` (l'onglet est sélectionné dès qu'il reçoit le focus) ou `manual`
                 (les flèches déplacent le focus, Entrée / Espace sélectionnent).
  - lazy       : un panneau n'est rendu qu'à sa première sélection (puis conservé).
  - class d'un SocleTab : posée sur son bouton, par ex. pour y redéfinir l'accent
            ([--socle-color-accent:…] [--socle-color-accent-text:…]) et colorer cet onglet seul.
  - Fonds : --socle-tabs-bg (bandeau, défaut --socle-color-surface-muted) et --socle-tabs-active-bg
            (onglet sélectionné, défaut --socle-color-surface). Les panneaux n'ont pas de fond.

-->
<script setup lang="ts" generic="T extends string | number">
import {
  Comment,
  computed,
  Fragment,
  isVNode,
  onMounted,
  onUpdated,
  Text,
  useId,
  warn,
  type FunctionalComponent,
  type VNode,
} from 'vue'
import SocleTab from './SocleTab.vue'

export type TabsOrientation = 'horizontal' | 'vertical'
export type TabsActivation = 'auto' | 'manual'

const props = withDefaults(
  defineProps<{
    /** Disposition : onglets au-dessus (horizontal) ou à gauche (vertical) des panneaux. */
    orientation?: TabsOrientation
    /** auto : le focus sélectionne l'onglet ; manual : Entrée / Espace pour sélectionner. */
    activation?: TabsActivation
    /** Ne rend un panneau qu'à sa première sélection (le contenu est ensuite conservé). */
    lazy?: boolean
    /** Nom accessible de la liste d'onglets. */
    ariaLabel?: string
    /** Id d'un élément visible qui nomme la liste d'onglets (prioritaire sur ariaLabel). */
    ariaLabelledby?: string
  }>(),
  { orientation: 'horizontal', activation: 'auto', lazy: false },
)

const model = defineModel<T | null>({ default: null })

const slots = defineSlots<{
  /** Les onglets : des balises SocleTab. */
  default?(): unknown
}>()

/* ---------- Lecture des balises SocleTab ---------- */

type TabSlot = (props: { selected: boolean }) => VNode[]

interface Tab {
  value: T
  label?: string
  disabled: boolean
  /** Attributs du bouton (class comprise). */
  attrs: Record<string, unknown>
  labelSlot?: TabSlot
  panelSlot?: TabSlot
}

/** Balises SocleTab d'un contenu de slot, en traversant les fragments (v-for, <template>, <slot>). */
function findTabs(nodes: unknown): VNode[] {
  if (Array.isArray(nodes)) return nodes.flatMap(findTabs)
  if (!isVNode(nodes) || nodes.type === Comment) return []
  if (nodes.type === Fragment) return findTabs(nodes.children)
  if (nodes.type === SocleTab) return [nodes]
  if (nodes.type !== Text || String(nodes.children).trim()) {
    warn('SocleTabs n\'accepte que des SocleTab dans son slot : contenu ignoré.')
  }
  return []
}

function toTab(node: VNode): Tab {
  // Props brutes du vnode : `disabled` écrit sans valeur vaut ''.
  const { value, label, disabled, key, ref, ref_for, ref_key, ...attrs } = node.props ?? {}
  const content = node.children as { default?: TabSlot; label?: TabSlot } | null
  return {
    value,
    label,
    disabled: disabled === '' || !!disabled,
    attrs,
    labelSlot: content?.label,
    panelSlot: content?.default,
  }
}

/** Onglets du dernier rendu, pour les gestionnaires d'événements. */
let tabs: Tab[] = []
let selectedIndex = -1

/**
 * À appeler pendant le rendu, et une seule fois : c'est ce qui rend le composant dépendant de ce que
 * lit le slot. Un `computed` ne serait pas invalidé quand le parent fournit un nouveau slot.
 */
function readTabs() {
  tabs = findTabs(slots.default?.()).map(toTab)
  const i = tabs.findIndex((t) => t.value === model.value)
  selectedIndex = i >= 0 && !tabs[i]!.disabled ? i : tabs.findIndex((t) => !t.disabled)
  const selected = tabs[selectedIndex]
  if (selected) visited.add(selected.value)
  return { tabs, selectedIndex }
}

/** Rend un slot de SocleTab. */
const TabContent: FunctionalComponent<{ content: TabSlot; selected: boolean }> = (p) =>
  p.content({ selected: p.selected })
TabContent.props = ['content', 'selected']

/* ---------- Identifiants ---------- */
const uid = useId()
const tabId = (i: number) => `${uid}-tab-${i}`
const panelId = (i: number) => `${uid}-panel-${i}`

/* ---------- Sélection ---------- */

/** Panneaux déjà affichés (mode lazy). Rempli pendant le rendu, donc volontairement non réactif. */
const visited = new Set<T>()

// v-model vide, inconnu ou désactivé : on le remet sur l'onglet réellement affiché.
function syncModel() {
  const tab = tabs[selectedIndex]
  if (tab && tab.value !== model.value) model.value = tab.value
}
onMounted(syncModel)
onUpdated(syncModel)

function select(i: number) {
  const tab = tabs[i]
  if (tab && !tab.disabled) model.value = tab.value
}

/* ---------- Clavier ---------- */

/** Prochain onglet actif dans la direction donnée, en bouclant ; -1 si aucun. */
function nextEnabled(from: number, dir: 1 | -1): number {
  const n = tabs.length
  for (let k = 1; k <= n; k++) {
    const i = (((from + dir * k) % n) + n) % n
    if (!tabs[i]!.disabled) return i
  }
  return -1
}

function focusTab(i: number) {
  if (i < 0) return
  document.getElementById(tabId(i))?.focus()
  if (props.activation === 'auto') select(i)
}

function onKeydown(e: KeyboardEvent, i: number) {
  const vertical = props.orientation === 'vertical'
  const rtl = getComputedStyle(e.currentTarget as Element).direction === 'rtl'
  const prevKey = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
  const nextKey = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'

  let target: number
  switch (e.key) {
    case prevKey:
      target = nextEnabled(i, -1)
      break
    case nextKey:
      target = nextEnabled(i, 1)
      break
    case 'Home':
      target = nextEnabled(-1, 1)
      break
    case 'End':
      target = nextEnabled(tabs.length, -1)
      break
    default:
      return // Entrée / Espace : clic natif du bouton
  }
  e.preventDefault()
  focusTab(target)
}

/* ---------- Classes (exclusives : pas de conflit d'ordre CSS Tailwind) ---------- */
const vertical = computed(() => props.orientation === 'vertical')

function tabClass(selected: boolean) {
  return [
    vertical.value ? '-me-px rounded-s-socle-sm border-e-3 text-start' : 'rounded-t-socle-sm border-b-3',
    selected
      ? 'border-socle-accent bg-socle-tabs-active-bg text-socle-accent-text'
      : 'border-transparent text-socle-text-muted enabled:hover:border-socle-border enabled:hover:text-socle-text',
  ]
}
</script>

<template>
  <div :class="vertical ? 'flex' : ''">
    <!-- Boucle à un seul élément : lit les onglets une fois par rendu. -->
    <template v-for="view in [readTabs()]" :key="0">
      <div
        role="tablist"
        :aria-label="ariaLabelledby ? undefined : ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-orientation="vertical ? 'vertical' : undefined"
        :class="
          vertical
            ? 'flex shrink-0 flex-col gap-1 border-e border-socle-border-subtle bg-socle-tabs-bg py-2 ps-2'
            : 'flex gap-1 overflow-x-auto bg-socle-tabs-bg pt-2 ps-2 shadow-[inset_0_-1px_0_var(--socle-color-border-subtle)]'
        "
      >
        <button
          v-for="(t, i) in view.tabs"
          :key="t.value"
          v-bind="t.attrs"
          :id="tabId(i)"
          type="button"
          role="tab"
          :aria-selected="i === view.selectedIndex"
          :aria-controls="panelId(i)"
          :tabindex="i === view.selectedIndex ? 0 : -1"
          :disabled="t.disabled"
          class="cursor-pointer whitespace-nowrap px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-socle-accent/40 disabled:cursor-not-allowed disabled:opacity-40"
          :class="tabClass(i === view.selectedIndex)"
          @click="select(i)"
          @keydown="onKeydown($event, i)"
        >
          <TabContent v-if="t.labelSlot" :content="t.labelSlot" :selected="i === view.selectedIndex" />
          <template v-else>{{ t.label }}</template>
        </button>
      </div>

      <div :class="vertical ? 'min-w-0 flex-1' : ''">
        <!--
          Panneau masqué : hidden="until-found" (repli : hidden simple pour un onglet désactivé,
          que la recherche ne doit pas révéler). Aucune marge ni bordure sur le panneau lui-même :
          masqué, il garde sa boîte (content-visibility: hidden) ; l'espacement est sur le contenu.
        -->
        <div
          v-for="(t, i) in view.tabs"
          :id="panelId(i)"
          :key="t.value"
          role="tabpanel"
          :aria-labelledby="tabId(i)"
          tabindex="0"
          :hidden="i === view.selectedIndex ? false : t.disabled ? true : 'until-found'"
          class="rounded-socle-sm outline-none focus-visible:ring-2 focus-visible:ring-socle-accent/40"
          @beforematch="select(i)"
        >
          <div v-if="t.panelSlot && (!lazy || visited.has(t.value))" :class="vertical ? 'ps-6' : 'pt-4'">
            <TabContent :content="t.panelSlot" :selected="i === view.selectedIndex" />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
