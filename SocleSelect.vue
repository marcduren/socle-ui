<!--
  Prérequis : Vue >= 3.5 (useId, generics), Tailwind CSS v4 avec `@import "socle-ui/tailwind.css"` (utilitaire socle-field-box).
  <SocleSelect
    v-model="country"
    label="Pays"
    name="country"
    :options="[
      { value: 'fr', label: 'France' },
      { value: 'be', label: 'Belgique' },
      { value: 'lu', label: 'Luxembourg', disabled: true },
    ]"
    hint="Pays de livraison."
    :error="errors.country"
    required
  />

  - Erreur : comme SocleInput, la prop `error` colore le champ, affiche le message (annoncé poliment)
             et pose aria-invalid ; `hint` est affiché tant qu'il n'y a pas d'erreur.
  - Groupes (<optgroup>) : un élément { label, options, disabled? } dans `options` affiche ses options
             sous un intitulé. `disabled` sur le groupe désactive toutes ses options.
             :options="[{ label: 'Europe', options: [...] }, { label: 'Afrique', options: [...] }]"
  - required : astérisque sur le label + aria-required. La validation reste à faire côté appelant
               (un <input type="hidden"> n'est jamais validé par le navigateur).
  - Slots    : `prefix` ({ option }) dans le bouton, avant le libellé (icône, drapeau de l'option choisie) ;
               `option` ({ option, selected }) pour le rendu d'une option dans la liste.
-->
<script setup lang="ts" generic="T extends string | number">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch, computed } from 'vue'
import SocleField from './SocleField.vue'

export interface SelectOption<V> {
  value: V
  label: string
  disabled?: boolean
}

/** Groupe d'options, équivalent d'un <optgroup>. */
export interface SelectGroup<V> {
  label: string
  options: SelectOption<V>[]
  /** Désactive toutes les options du groupe. */
  disabled?: boolean
}

export type SelectItem<V> = SelectOption<V> | SelectGroup<V>

const props = withDefaults(
  defineProps<{
    /** Options, éventuellement regroupées (voir SelectGroup). */
    options: SelectItem<T>[]
    label?: string
    placeholder?: string
    /** Si défini, un <input type="hidden"> est rendu pour les envois de formulaire classiques (PHP, etc.) */
    name?: string
    disabled?: boolean
    /** Nom accessible quand il n'y a pas de `label` visible (sinon le placeholder est utilisé). */
    ariaLabel?: string
    /** Texte d'aide sous le champ (remplacé par `error` si présent). */
    hint?: string
    /** Message d'erreur : met le champ en erreur. */
    error?: string
    required?: boolean
  }>(),
  { placeholder: 'Sélectionner…' },
)

const model = defineModel<T | null>({ default: null })

defineSlots<{
  /** Contenu décoratif dans le bouton, avant le libellé. `option` : l'option choisie, ou null. */
  prefix?(props: { option: SelectOption<T> | null }): unknown
  option?(props: { option: SelectOption<T>; selected: boolean }): unknown
}>()

/* ---------- Identifiants ---------- */
const uid = useId()
const triggerId = `${uid}-trigger`
const listId = `${uid}-list`
const optionId = (i: number) => `${uid}-opt-${i}`
const groupId = (g: number) => `${uid}-group-${g}`
// Un nom d'ancre unique par instance (dashed-ident) pour pouvoir en afficher plusieurs.
const anchorName = `--select-${uid.replace(/[^a-zA-Z0-9_-]/g, '')}`

/* ---------- État ---------- */
const field = ref<InstanceType<typeof SocleField> | null>(null)
const root = computed(() => field.value?.root ?? null)
const trigger = ref<HTMLButtonElement | null>(null)
const listbox = ref<HTMLElement | null>(null)
const open = ref(false)
const activeIndex = ref(-1)

/* ---------- Options à plat et groupes ---------- */
interface FlatOption {
  option: SelectOption<T>
  /** Index dans la liste à plat : sert à la navigation et aux identifiants. */
  index: number
  /** Désactivée elle-même ou par son groupe. */
  disabled: boolean
}

interface Section {
  key: string
  /** Absent pour une suite d'options hors groupe. */
  group?: { id: string; label: string }
  items: FlatOption[]
}

const isGroup = (item: SelectItem<T>): item is SelectGroup<T> => 'options' in item

/** Les options consécutives hors groupe forment une section anonyme ; chaque groupe, une section. */
const sections = computed<Section[]>(() => {
  const result: Section[] = []
  let index = 0
  let loose: Section | null = null
  props.options.forEach((item, k) => {
    if (isGroup(item)) {
      loose = null
      result.push({
        key: `g${k}`,
        group: { id: groupId(k), label: item.label },
        items: item.options.map((option) => ({
          option,
          index: index++,
          disabled: !!(item.disabled || option.disabled),
        })),
      })
    } else {
      if (!loose) result.push((loose = { key: `o${k}`, items: [] }))
      loose.items.push({ option: item, index: index++, disabled: !!item.disabled })
    }
  })
  return result
})

const flat = computed(() => sections.value.flatMap((s) => s.items))

const selectedIndex = computed(() => flat.value.findIndex((o) => o.option.value === model.value))
const selected = computed(() => flat.value[selectedIndex.value]?.option ?? null)

/* ---------- Navigation ---------- */
/** Prochain index non désactivé dans la direction donnée, ou -1. */
function nextEnabled(from: number, dir: 1 | -1): number {
  for (let i = from + dir; i >= 0 && i < flat.value.length; i += dir) {
    if (!flat.value[i]!.disabled) return i
  }
  return -1
}

function move(dir: 1 | -1) {
  const n = nextEnabled(activeIndex.value, dir)
  if (n >= 0) activeIndex.value = n
}

function show() {
  if (props.disabled || open.value) return
  listbox.value?.showPopover()
  open.value = true
  activeIndex.value =
    selectedIndex.value >= 0 && !flat.value[selectedIndex.value]!.disabled
      ? selectedIndex.value
      : nextEnabled(-1, 1)
}

function hide() {
  if (!open.value) return
  listbox.value?.hidePopover()
  open.value = false
  activeIndex.value = -1
}

function choose(i: number) {
  const entry = flat.value[i]
  if (!entry || entry.disabled) return
  model.value = entry.option.value
  hide()
}

/* ---------- Recherche au clavier (typeahead) ---------- */
let buffer = ''
let bufferTimer: ReturnType<typeof setTimeout> | undefined

function typeahead(char: string) {
  buffer += char.toLowerCase()
  clearTimeout(bufferTimer)
  bufferTimer = setTimeout(() => (buffer = ''), 500)

  // Point de départ : option active si la liste est ouverte, sinon option sélectionnée.
  // Sans point de départ, on cherche dès la première option ; sinon un premier caractère
  // passe à l'option suivante.
  const base = open.value ? activeIndex.value : selectedIndex.value
  let i = findByPrefix(buffer, base < 0 ? 0 : base + (buffer.length === 1 ? 1 : 0))
  // Même lettre retapée (« bb ») sans option qui commence ainsi : on passe à la suivante en « b ».
  const first = buffer.charAt(0)
  if (i < 0 && buffer === first.repeat(buffer.length)) i = findByPrefix(first, base + 1)
  if (i < 0) return
  if (!open.value) show()
  activeIndex.value = i
}

/** Première option non désactivée dont le libellé commence par `prefix`, en bouclant depuis `start` ; ou -1. */
function findByPrefix(prefix: string, start: number): number {
  const n = flat.value.length
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n
    const o = flat.value[i]!
    if (!o.disabled && o.option.label.toLowerCase().startsWith(prefix)) return i
  }
  return -1
}

/* ---------- Événements ---------- */
function onKeydown(e: KeyboardEvent) {
  if (props.disabled) return

  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      e.preventDefault()
      if (!open.value) show()
      else move(e.key === 'ArrowDown' ? 1 : -1)
      break
    case 'Home':
    case 'End':
      if (!open.value) return
      e.preventDefault()
      activeIndex.value = e.key === 'Home' ? nextEnabled(-1, 1) : nextEnabled(flat.value.length, -1)
      break
    case ' ':
    case 'Enter':
      e.preventDefault()
      // Recherche en cours (« new y » → « New York ») : l'espace fait partie du texte cherché.
      if (e.key === ' ' && buffer) typeahead(' ')
      else if (!open.value) show()
      else choose(activeIndex.value)
      break
    case 'Escape':
      if (open.value) {
        e.preventDefault()
        hide()
      }
      break
    case 'Tab':
      hide()
      break
    default:
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeahead(e.key)
  }
}

function toggle() {
  open.value ? hide() : show()
}

/** Garde `open` synchronisé si le navigateur ferme le popover de lui-même. */
function onToggle(e: Event) {
  open.value = (e as ToggleEvent).newState === 'open'
}

/** Ferme la liste quand le focus quitte le composant (pas seulement sur Tab). */
function onFocusOut(e: FocusEvent) {
  if (!root.value?.contains(e.relatedTarget as Node | null)) hide()
}

/** Comme un <select> natif, un clic sur le label donne le focus sans ouvrir la liste
 *  (par défaut, cliquer le label d'un <button> déclencherait un clic dessus). */
function onLabelClick(e: MouseEvent) {
  e.preventDefault()
  trigger.value?.focus()
}

watch(
  () => props.disabled,
  (d) => {
    if (d) hide()
  },
)

function onDocumentPointerDown(e: PointerEvent) {
  if (open.value && !root.value?.contains(e.target as Node)) hide()
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown))
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  clearTimeout(bufferTimer)
})


watch(activeIndex, async (i) => {
  if (!open.value || i < 0) return
  await nextTick()
  const el = document.getElementById(optionId(i))
  // Première option d'un groupe : on fait aussi apparaître son intitulé.
  const header = el?.previousElementSibling
  if (header?.getAttribute('role') === 'presentation') header.scrollIntoView({ block: 'nearest' })
  el?.scrollIntoView({ block: 'nearest' })
})
</script>

<template>
  <SocleField
    ref="field"
    v-slot="{ labelId, describedBy }"
    :control-id="triggerId"
    :label="label"
    :required="required"
    :hint="hint"
    :error="error"
    :style="{ '--socle-anchor': anchorName }"
    @focusout="onFocusOut"
    @label-click="onLabelClick"
  >

    <!-- Le bouton est l'ancre -->
    <button
      :id="triggerId"
      ref="trigger"
      type="button"
      role="combobox"
      :aria-label="label ? undefined : (ariaLabel ?? placeholder)"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listId"
      :aria-activedescendant="open && activeIndex >= 0 ? optionId(activeIndex) : undefined"
      :aria-invalid="error ? true : undefined"
      :aria-required="required || undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
      class="socle-select-trigger socle-field-box flex w-full items-center justify-between gap-2 bg-socle-surface py-2 text-left outline-none disabled:cursor-not-allowed disabled:opacity-50"
      @click="toggle"
      @keydown="onKeydown"
      @keyup.space.prevent
    >
      <!-- Dans un <button> : contenu décoratif seulement (pas de lien ni de bouton) -->
      <span v-if="$slots.prefix" class="flex shrink-0 items-center text-socle-text-subtle">
        <slot name="prefix" :option="selected" />
      </span>
      <span class="min-w-0 flex-1 truncate" :class="{ 'text-socle-placeholder': !selected }">
        {{ selected?.label ?? placeholder }}
      </span>
      <svg
        class="size-4 shrink-0 text-socle-text-subtle transition-transform duration-150 motion-reduce:transition-none"
        :class="{ 'rotate-180': open }"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m5 7.5 5 5 5-5" />
      </svg>
    </button>

    <!-- La liste est un popover (top layer) ancré au bouton -->
    <ul
      :id="listId"
      ref="listbox"
      popover="manual"
      role="listbox"
      :aria-labelledby="label ? labelId : undefined"
      :aria-label="label ? undefined : (ariaLabel ?? placeholder)"
      class="socle-select-listbox list-none overflow-y-auto rounded-socle border border-socle-border-subtle bg-socle-surface p-1 text-socle-text shadow-lg"
      @toggle="onToggle"
      @mousedown.prevent
    >
      <!-- Chaque section est un <ul> : role="group" pour un groupe (motif APG « listbox grouped »),
           role="none" pour des options hors groupe. -->
      <li v-for="section in sections" :key="section.key" role="none">
        <ul
          :role="section.group ? 'group' : 'none'"
          :aria-labelledby="section.group?.id"
          class="list-none"
        >
          <li
            v-if="section.group"
            :id="section.group.id"
            role="presentation"
            class="cursor-default select-none truncate px-2.5 pb-1 pt-2 text-xs font-semibold text-socle-text-subtle"
          >
            {{ section.group.label }}
          </li>
          <li
            v-for="{ option: opt, index: i, disabled: off } in section.items"
            :id="optionId(i)"
            :key="opt.value"
            role="option"
            :aria-selected="opt.value === model"
            :aria-disabled="off || undefined"
            class="flex cursor-default select-none items-center justify-between gap-2 rounded-socle-sm px-2.5 py-1.5"
            :class="[
              off ? 'opacity-40' : '',
              i === activeIndex && !off && opt.value !== model ? 'bg-socle-surface-hover' : '',
              opt.value === model ? 'bg-socle-accent font-medium text-socle-on-accent' : '',
              // Option sélectionnée ET active : un liseré garde le curseur clavier visible
              opt.value === model && i === activeIndex ? 'ring-2 ring-inset ring-socle-on-accent/60' : '',
            ]"
            @mousemove="!off && (activeIndex = i)"
            @click="choose(i)"
          >
            <slot name="option" :option="opt" :selected="opt.value === model">
              <span class="truncate">{{ opt.label }}</span>
            </slot>
            <svg
              v-if="opt.value === model"
              class="size-4 shrink-0"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m4.5 10.5 3.5 3.5 7.5-8" />
            </svg>
          </li>
        </ul>
      </li>
    </ul>

    <!-- disabled : comme un <select disabled>, la valeur n'est pas envoyée avec le formulaire -->
    <input v-if="name" type="hidden" :name="name" :value="model ?? ''" :disabled="disabled" />
  </SocleField>
</template>
