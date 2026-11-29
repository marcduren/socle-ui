/*
  classes.ts — classes Tailwind communes aux composants Socle.

  Remplacé par l'utilitaire `socle-field-box`, défini dans tailwind.css.
  Conservé pour ne pas casser les imports existants : sera retiré dans une prochaine version.
*/

/** @deprecated Sans effet : l'utilitaire `socle-field-box` détecte lui-même le mode de focus. */
export type FocusMode = 'within' | 'visible'

/**
 * @deprecated Écrire directement la classe `socle-field-box` (définie dans `socle-ui/tailwind.css`).
 * Les options sont ignorées : l'utilitaire lit l'état dans le DOM. L'erreur demande
 * `aria-invalid="true"`, la désactivation `disabled`, sur le cadre ou sur un enfant direct.
 */
export function fieldBoxClass(_options?: { focus?: FocusMode; error?: string | boolean; disabled?: boolean }) {
  return 'socle-field-box'
}
