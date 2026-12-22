/*
  useFormValidation.ts
  Validation d'un formulaire côté appelant : calcule les messages d'erreur à passer
  à la prop `error` des champs Socle. Les composants affichent l'erreur, ce composable la calcule.
  Prérequis : Vue >= 3.5.

  const form = reactive({ name: '', email: '', quantity: 1 })
  const { errors, validate, focusFirstError } = useFormValidation(form, {
    name: [required('Le nom est obligatoire.')],
    email: [required("L'e-mail est obligatoire."), email()],
    quantity: [(v) => (typeof v === 'number' && v >= 1) || 'Au moins 1.'],
  })

  async function onSubmit(e: SubmitEvent) {
    if (!validate()) return focusFirstError(e.target as HTMLFormElement)
    …
  }

  <SocleInput v-model.trim="form.name" label="Nom" :error="errors.name" required />

  - Règle      : (valeur, valeurs) => message d'erreur (string) si invalide, autre chose sinon
                 (true, undefined…). On l'écrit souvent `(v) => condition || 'message'`.
                 Le second argument donne accès aux autres champs (confirmation de mot de passe…).
  - Ordre      : les règles d'un champ s'exécutent dans l'ordre ; la première en échec donne le message.
  - Revalidation : un champ déjà validé est revalidé à chaque changement de sa valeur,
                 pour que l'erreur disparaisse dès qu'elle est corrigée (option `revalidate`).
*/
import { nextTick, reactive, toValue, watch, type MaybeRefOrGetter } from 'vue'

/** Une règle : renvoie un message (string non vide) si la valeur est invalide. */
export type ValidationRule<V = unknown, T = unknown> = (
  value: V,
  values: T,
) => string | boolean | null | undefined

/** Règles par champ : un tableau de règles pour chaque clé à valider. */
export type ValidationRules<T extends object> = {
  [K in keyof T]?: ValidationRule<T[K], T>[]
}

export type ValidationErrors<T extends object> = Partial<Record<keyof T, string>>

export interface FormValidationOptions {
  /** Revalide un champ déjà validé quand sa valeur change. Par défaut `true`. */
  revalidate?: boolean
}

/** Contrôles à essayer dans un cadre en erreur qui n'est pas lui-même focalisable. */
const CONTROLS = 'input, select, textarea, button, [tabindex]'

export function useFormValidation<T extends object>(
  values: MaybeRefOrGetter<T>,
  rules: ValidationRules<T>,
  options: FormValidationOptions = {},
) {
  const { revalidate = true } = options
  const errors = reactive({}) as ValidationErrors<T>
  /** Champs validés au moins une fois depuis le dernier `clearErrors()`. */
  const validated = new Set<keyof T>()
  const keys = Object.keys(rules) as (keyof T)[]

  /** Premier message d'erreur du champ, ou `undefined`. */
  function check(key: keyof T): string | undefined {
    const all = toValue(values)
    for (const rule of rules[key] ?? []) {
      const result = rule(all[key], all)
      if (typeof result === 'string' && result) return result
    }
    return undefined
  }

  /** Valide un champ, met à jour `errors` et renvoie `true` s'il est valide. */
  function validateField(key: keyof T): boolean {
    validated.add(key)
    const message = check(key)
    if (message) errors[key] = message
    else delete errors[key]
    return !message
  }

  /** Valide tous les champs et renvoie `true` si le formulaire est valide. */
  function validate(): boolean {
    let ok = true
    for (const key of keys) ok = validateField(key) && ok
    return ok
  }

  /** Efface l'erreur d'un champ, ou toutes les erreurs ; arrête la revalidation correspondante. */
  function clearErrors(key?: keyof T) {
    for (const k of key === undefined ? keys : [key]) {
      delete errors[k]
      validated.delete(k)
    }
  }

  /**
   * Donne le focus au premier champ en erreur (`aria-invalid="true"`) dans `container`,
   * après la mise à jour du DOM. Les lecteurs d'écran annoncent alors le champ et son message.
   * Si l'élément en erreur est un cadre non focalisable (`role="group"`…), le focus va au premier
   * contrôle focalisable qu'il contient.
   */
  async function focusFirstError(container: ParentNode | null | undefined = document) {
    await nextTick()
    for (const field of container?.querySelectorAll<HTMLElement>('[aria-invalid="true"]') ?? []) {
      for (const el of [field, ...field.querySelectorAll<HTMLElement>(CONTROLS)]) {
        // Le navigateur sait seul si l'élément est focalisable (désactivé, masqué…) : on essaie, puis on vérifie.
        el.focus()
        if ((el.getRootNode() as Document | ShadowRoot).activeElement === el) return
      }
    }
  }

  if (revalidate) {
    for (const key of keys) {
      watch(
        () => toValue(values)[key],
        () => {
          if (validated.has(key)) validateField(key)
        },
      )
    }
  }

  return { errors, validate, validateField, clearErrors, focusFirstError }
}

/* ---------- Règles courantes ----------
  Hors `required`, une valeur vide (null, undefined, '', tableau vide) est acceptée :
  combinez avec `required` pour rendre le champ obligatoire. */

const isEmpty = (v: unknown) =>
  v == null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0)

/** Valeur obligatoire : refuse null, undefined, une chaîne vide ou blanche, un tableau vide et `false`. */
export const required =
  (message = 'Ce champ est obligatoire.'): ValidationRule =>
  (v) =>
    isEmpty(v) || v === false ? message : true

/** Texte conforme à une expression régulière. */
export const pattern =
  (regex: RegExp, message = "Le format n'est pas valide."): ValidationRule =>
  (v) =>
    isEmpty(v) || regex.test(String(v)) || message

/** Adresse e-mail (vérification de forme simple : « x@y.z »). */
export const email = (message = "Cette adresse e-mail n'est pas valide."): ValidationRule =>
  pattern(/^\S+@\S+\.\S+$/, message)

/** Longueur minimale d'un texte ou d'un tableau. */
export const minLength =
  (n: number, message = `Au moins ${n} caractère${n > 1 ? 's' : ''}.`): ValidationRule =>
  (v) =>
    isEmpty(v) || (v as string | unknown[]).length >= n || message

/** Longueur maximale d'un texte ou d'un tableau. */
export const maxLength =
  (n: number, message = `Au plus ${n} caractère${n > 1 ? 's' : ''}.`): ValidationRule =>
  (v) =>
    isEmpty(v) || (v as string | unknown[]).length <= n || message

/** Nombre minimal (un texte non numérique est refusé). */
export const min =
  (n: number, message = `La valeur doit être supérieure ou égale à ${n}.`): ValidationRule =>
  (v) =>
    isEmpty(v) || Number(v) >= n || message

/** Nombre maximal (un texte non numérique est refusé). */
export const max =
  (n: number, message = `La valeur doit être inférieure ou égale à ${n}.`): ValidationRule =>
  (v) =>
    isEmpty(v) || Number(v) <= n || message
