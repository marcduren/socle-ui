/*
  Données et état partagés entre les pages de la démo.
  `form` est un état global : il est conservé d'une page à l'autre, et la boîte modale
  de la page « Boîtes de dialogue » modifie les mêmes valeurs que le formulaire.
*/
import { reactive } from 'vue'
import type { SelectItem, SelectOption } from 'socle-ui'

/** Pays regroupés par continent : montre les groupes d'options (<optgroup>) de SocleSelect. */
export const countries: SelectItem<string>[] = [
  {
    label: 'Europe',
    options: [
      { value: 'fr', label: 'France' },
      { value: 'be', label: 'Belgique' },
      { value: 'ch', label: 'Suisse' },
      { value: 'lu', label: 'Luxembourg', disabled: true },
    ],
  },
  { label: 'Amérique', options: [{ value: 'ca', label: 'Canada' }] },
  {
    label: 'Afrique',
    options: [
      { value: 'ma', label: 'Maroc' },
      { value: 'sn', label: 'Sénégal' },
    ],
  },
  { label: 'Asie (bientôt)', disabled: true, options: [{ value: 'jp', label: 'Japon' }] },
]

export const priorities: SelectOption<number>[] = [
  { value: 1, label: 'Basse' },
  { value: 2, label: 'Normale' },
  { value: 3, label: 'Haute' },
]

/** Canaux de notification : groupe de cases à cocher. */
export const channels = ['E-mail', 'SMS', 'Courrier']

/* ---------- Dates ---------- */
const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const today = new Date()
// Livraison possible de demain à dans trois mois.
export const minDelivery = iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1))
export const maxDelivery = iso(new Date(today.getFullYear(), today.getMonth() + 3, today.getDate()))
export const maxBirthday = iso(today)

/* ---------- Formulaire ---------- */
export const emptyForm = () => ({
  name: '',
  email: '',
  quantity: 1 as number | string | null,
  country: null as string | null,
  priority: null as number | null,
  delivery: null as string | null,
  birthday: null as string | null,
  comment: '',
  channels: ['E-mail'] as string[],
  terms: false,
})

export type Form = ReturnType<typeof emptyForm>

export const form = reactive(emptyForm())

/** Cadre commun des blocs de démo. */
export const card = 'rounded-socle-lg border border-socle-border-subtle bg-socle-surface p-6 shadow-sm'
