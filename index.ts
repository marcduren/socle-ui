export { default as SocleCheckbox } from './SocleCheckbox.vue'
export { default as SocleDatePicker } from './SocleDatePicker.vue'
export { default as SocleDialog } from './SocleDialog.vue'
export { default as SocleField } from './SocleField.vue'
export { default as SocleInput } from './SocleInput.vue'
export { default as SoclePopover } from './SoclePopover.vue'
export { default as SocleSelect } from './SocleSelect.vue'
export { default as SocleTab } from './SocleTab.vue'
export { default as SocleTabs } from './SocleTabs.vue'
export { useDialog } from './useDialog'
export {
  email,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
  useFormValidation,
} from './useFormValidation'
/**
 * Version de socle-ui, identique au champ `version` de package.json.
 * À mettre à jour avec lui à chaque publication.
 */
export const version = '0.18.0'

export type { PopoverAlign, PopoverPlacement } from './SoclePopover.vue'
export type { SelectGroup, SelectItem, SelectOption } from './SocleSelect.vue'
export type { TabsActivation, TabsOrientation } from './SocleTabs.vue'
export type { DialogController } from './useDialog'
export type {
  FormValidationOptions,
  ValidationErrors,
  ValidationRule,
  ValidationRules,
} from './useFormValidation'
