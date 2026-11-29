/*
  Apparence de la démo : thème, accent et arrondi.
  Chaque réglage est un attribut de <html> (data-theme, data-accent, data-radius) ; style.css
  y associe des valeurs de tokens --socle-*. Les composants ne savent rien de ces réglages :
  ils lisent seulement les tokens. Les choix sont gardés dans localStorage.
*/
import { reactive, watchEffect } from 'vue'
import type { SelectOption } from 'socle-ui'

export type ThemeMode = 'system' | 'light' | 'dark'
export type Accent = 'teal' | 'indigo' | 'rose' | 'amber'
export type Radius = 'square' | 'default' | 'round'

export const themeOptions: SelectOption<ThemeMode>[] = [
  { value: 'system', label: 'Selon le système' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

export const accentOptions: SelectOption<Accent>[] = [
  { value: 'teal', label: 'Teal (défaut)' },
  { value: 'indigo', label: 'Indigo' },
  { value: 'rose', label: 'Rose' },
  { value: 'amber', label: 'Ambre' },
]

export const radiusOptions: SelectOption<Radius>[] = [
  { value: 'square', label: 'Carré (0,125 rem)' },
  { value: 'default', label: 'Défaut (0,5 rem)' },
  { value: 'round', label: 'Arrondi (0,875 rem)' },
]

const STORAGE_KEY = 'socle-demo-appearance'

const defaults = { theme: 'system' as ThemeMode, accent: 'teal' as Accent, radius: 'default' as Radius }

function load(): typeof defaults {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return { ...defaults }
  }
}

export const appearance = reactive(load())

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
const systemDark = reactive({ value: darkQuery.matches })
darkQuery.addEventListener('change', (e) => (systemDark.value = e.matches))

/** À appeler une fois au démarrage, avant le montage (évite un flash du thème clair). */
export function applyAppearance() {
  watchEffect(() => {
    const root = document.documentElement
    const dark = appearance.theme === 'dark' || (appearance.theme === 'system' && systemDark.value)
    root.dataset.theme = dark ? 'dark' : 'light'
    root.dataset.accent = appearance.accent
    root.dataset.radius = appearance.radius
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance))
  })
}
