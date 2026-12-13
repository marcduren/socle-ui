# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projet

`socle-ui` : bibliothèque de composants Vue 3 (≥ 3.5) accessibles, stylés avec Tailwind CSS v4, bâtis sur les éléments natifs du navigateur (`<dialog>`, attribut `popover`, CSS Anchor Positioning, `hidden="until-found"`). Préférer ce que le navigateur sait faire plutôt que le réimplémenter en JavaScript.

**Le paquet est distribué en sources** (`.vue`, `.ts`) : pas d'étape de build, pas de `node_modules` à la racine. C'est le bundler de l'application consommatrice qui compile.

Tout est en français : textes d'interface, commentaires, documentation, messages de commit.

## Commandes

Il n'y a ni tests ni linter. La seule vérification est le typage, via l'application de démo :

```sh
cd demo
npm install
npm run dev         # serveur de développement
npm run typecheck   # vue-tsc --noEmit : vérifie aussi les composants du dossier parent
npm run build       # typecheck + build de production
```

La démo importe `socle-ui` depuis le dossier parent (alias dans `demo/vite.config.ts`, `paths` dans `demo/tsconfig.json`, `dedupe: ['vue']` pour éviter deux copies de Vue). Une modification de composant est visible immédiatement.

## Architecture

- **Composants à plat à la racine** (`Socle*.vue`), exportés par `index.ts` avec leurs types. Chaque composant documente son usage dans un **commentaire en tête de fichier** ; la documentation détaillée (props, v-model, slots, clavier) est dans `docs/<Composant>.md`. Une modification d'API doit mettre à jour les trois : en-tête, `docs/`, et la démo si pertinent.
- **`SocleField.vue`** fournit l'habillage commun (label, hint, error, required, zone `aria-live`) à `SocleInput`, `SocleSelect`, `SocleDatePicker`. Les composants *affichent* l'erreur ; `useFormValidation.ts` la *calcule*.
- **Deux feuilles CSS, rôles distincts** :
  - `tailwind.css` : point d'entrée importé par l'application après `@import "tailwindcss"`. Déclare le `@source` des composants, les tokens `--socle-*` (couche `base`, donc surchargeables sans `!important`), leur exposition à Tailwind (`bg-socle-accent`, `rounded-socle`…) et les utilitaires `socle-field-box` et `socle-button*`. Tout ce qui utilise `@apply`, `@utility` ou `theme()` va ici.
  - `socle.css` : **CSS pur** (ni `@apply` ni `@utility`) pour ce qui ne s'exprime pas en utilitaires : animations, `::backdrop`, anchor positioning. Importé par `tailwind.css` dans `layer(components)` pour que les utilitaires de l'application l'emportent. Tous les sélecteurs sont préfixés `socle-`.
- **Surcharge par l'appelant** : une classe posée sur un composant (`w-80`, `rounded-full`…) doit l'emporter. Les valeurs par défaut vont donc dans la couche `components` (via `socle.css`), jamais en utilitaire codé en dur sur l'élément racine (cf. corrections 0.11.1 et 0.11.2 du CHANGELOG).
- **Apparence uniquement via les tokens sémantiques** `--socle-*` (pas de couleur Tailwind en dur dans les composants). Nouveau token → le déclarer dans `tailwind.css`, l'ajouter au tableau « Personnalisation » du README. Accent par défaut teal, logo en bleu : choix assumé.
- **Accessibilité** : rôles ARIA, navigation clavier complète, annonce des erreurs. Textes internes en français, remplaçables par une prop `labels` (`SocleDialog`, `SocleDatePicker`).
- **Projets complémentaires**, dépôts frères dans `../` : `socle-ui-table` (tableaux, sortis de socle-ui en 0.9.0) et `socle-ui-extra` (`SocleTooltip`, `SocleToaster`). Ils dépendent des tokens et utilitaires de socle-ui : un changement de token ou d'utilitaire peut les casser. Ne pas réintroduire leurs composants ici.

## Commits et versions

- Commits de travail en style conventionnel, en français (`feat:`, `fix:`, `style:`, `docs:`, `refactor!:`…), avec une entrée dans `CHANGELOG.md` sous `## [Non publié]` (format Keep a Changelog, sections `Ajouté` / `Modifié` / `Corrigé`…).
- Publication = commit séparé `Version X.Y.Z : <résumé>` qui change la version à **quatre endroits** : `package.json`, la constante `version` de `index.ts`, l'exemple `import { version }` du README, et le titre `[Non publié]` → `[X.Y.Z] - AAAA-MM-JJ` du CHANGELOG.
- Semver : avant 1.0.0, un changement incompatible fait passer la version mineure.
