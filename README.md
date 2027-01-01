<p align="center"><img src="assets/logo-wordmark.svg" width="271" height="64" alt="socle-ui"></p>

[Aperçu](https://www.socle-ui.pnum.fr/)

Composants Vue 3 accessibles, bâtis sur les éléments natifs du navigateur : `<dialog>`, l'API Popover et le CSS Anchor Positioning. Le style repose sur Tailwind CSS v4.

| Composant | Rôle |
| --- | --- |
| [`SocleInput`](docs/SocleInput.md) | Champ de saisie texte (avec préfixe / suffixe) |
| [`SocleSelect`](docs/SocleSelect.md) | Liste déroulante personnalisée (combobox) |
| [`SocleDatePicker`](docs/SocleDatePicker.md) | Sélecteur de date avec calendrier |
| [`SocleCheckbox`](docs/SocleCheckbox.md) | Case à cocher, seule ou en groupe |
| [`SocleDialog`](docs/SocleDialog.md) | Boîte de dialogue déplaçable, modale ou non |
| [`SoclePopover`](docs/SoclePopover.md) | Panneau flottant ancré à un bouton (menu, aide, petit formulaire) |
| [`SocleTabs`, `SocleTab`](docs/SocleTabs.md) | Onglets accessibles, trouvables par la recherche du navigateur |
| [`SocleField`](docs/SocleField.md) | Habillage commun d'un champ : label, aide, erreur |
| [`useDialog`](docs/useDialog.md) | Composable qui ouvre une boîte de dialogue et attend sa réponse |
| [`useFormValidation`](docs/useFormValidation.md) | Composable de validation d'un formulaire (règles par champ) |

Deux paquets complémentaires, construits sur socle-ui (mêmes tokens `--socle-*`, mêmes principes), s'installent à côté :

| Paquet | Contenu |
| --- | --- |
| [socle-ui-table](https://github.com/marcduren/socle-ui-table) | Tableaux : `SocleTable`, `SocleHeadRow`, `SocleRow`, `SocleCell`, `sortRows()`, `filterRows()`, `sumColumn()` |
| [socle-ui-extra](https://github.com/marcduren/socle-ui-extra) | Infobulle (`SocleTooltip`) et notifications (`SocleToaster`) |

La documentation de chaque composant (props, v-model, slots, clavier) est dans son propre fichier, dans le dossier [`docs/`](docs/).

## Sommaire

- [Prérequis](#prérequis)
- [Installation](#installation)
- [Démo](#démo)
- [Principes communs](#principes-communs)
- [Styles partagés](#styles-partagés)
- [Personnalisation](#personnalisation)
- [Organisation du projet](#organisation-du-projet)

## Prérequis

- **Vue ≥ 3.5** (`useId`, `defineModel`, composants génériques).
- **Tailwind CSS v4**, avec `@import "socle-ui/tailwind.css";` dans la feuille CSS de l'application.
- Un bundler qui compile les SFC et le TypeScript (Vite + `@vitejs/plugin-vue`, par exemple). Le paquet est distribué en sources (`.vue`, `.ts`), sans étape de build.
- Un navigateur récent qui prend en charge `<dialog>`, l'attribut `popover`, le CSS Anchor Positioning et `@starting-style`. `SocleTabs` utilise `hidden="until-found"` : sans prise en charge, les panneaux masqués restent simplement invisibles à la recherche du navigateur. La flèche de `SoclePopover` demande en plus les requêtes de conteneur ancré (`container-type: anchored`) : sans elles, elle est simplement masquée.

## Installation

> Le guide [INTEGRATION.md](INTEGRATION.md) détaille l'intégration dans un projet Vite + Vue + Tailwind, étape par étape : installation du paquet, configuration de Vite, Tailwind et TypeScript, et problèmes fréquents.

```ts
import { SocleInput, SocleSelect, SocleDatePicker, SocleDialog, SoclePopover } from 'socle-ui'
```

Chaque composant peut aussi être importé seul :

```ts
import SocleSelect from 'socle-ui/SocleSelect.vue'
```

La version du paquet est exportée sous forme de chaîne, pour l'afficher ou la journaliser :

```ts
import { version } from 'socle-ui'  // '0.17.0'
```

### Configuration de Tailwind

Tailwind v4 ignore `node_modules` lors de la détection automatique des sources. Il faut donc lui faire analyser le paquet, sinon les classes utilisées par les composants ne sont pas générées. Dans la feuille CSS principale de l'application :

```css
@import "tailwindcss";
@import "socle-ui/tailwind.css";
```

`tailwind.css` déclare lui-même le `@source` des composants, avec un chemin relatif au paquet : rien à adapter selon l'emplacement de la feuille. Il définit aussi l'utilitaire `socle-field-box`, le cadre des champs : cet import est **obligatoire**. L'ancienne écriture, `@source "../node_modules/socle-ui";`, ne suffit plus : les champs s'afficheraient sans bordure.

La feuille `socle.css` (animations, ancrage) est importée par `tailwind.css`, dans la couche `components` : rien à ajouter.

## Démo

Le dossier `demo/` contient une application Vite + Vue 3 + Tailwind CSS v4 qui utilise tous les composants, une page par famille avec une barre latérale de navigation (`demo/src/pages/`) : formulaire avec validation, affichage du `v-model` et des données envoyées, boutons (variantes, icônes, tailles, arrondi, désactivation), popovers (placements, menu, filtres persistants), onglets horizontaux et verticaux, boîtes de dialogue modale, non modale et de confirmation.

Le bloc « Apparence » de la barre latérale montre les [tokens sémantiques](#personnalisation) à l'œuvre : thème clair ou sombre, couleur d'accent et arrondi se règlent en direct. Chaque réglage redéfinit des variables `--socle-*` dans `demo/src/style.css`, et la démo elle-même n'utilise que ces tokens (`bg-socle-surface`, `text-socle-text-muted`, `rounded-socle`…). Le réglage « Animations » simule en plus `prefers-reduced-motion: reduce`, pour voir les composants sans transition sans changer les réglages du système.

```sh
cd demo
npm install
npm run dev        # serveur de développement
npm run build      # vérification des types (vue-tsc) + build de production
```

Elle importe `socle-ui` directement depuis les sources du dossier parent (alias dans `vite.config.ts`) : toute modification d'un composant est visible immédiatement. `npm run typecheck` vérifie aussi les types des composants eux-mêmes.

## Principes communs

### Champs de formulaire

`SocleInput`, `SocleSelect`, `SocleDatePicker` et `SocleCheckbox` partagent les mêmes props d'habillage :

| Prop | Type | Description |
| --- | --- | --- |
| `label` | `string` | Libellé affiché au-dessus du champ (à côté de la case pour `SocleCheckbox`) et relié au contrôle. |
| `hint` | `string` | Texte d'aide sous le champ, masqué quand une erreur est affichée. |
| `error` | `string` | Message d'erreur : colore le champ en rouge, affiche le message et pose `aria-invalid`. |
| `required` | `boolean` | Astérisque sur le label et champ annoncé comme obligatoire. |
| `disabled` | `boolean` | Désactive le champ. |
| `name` | `string` | Nom du champ pour les envois de formulaire classiques. |

- **Largeur** : un champ occupe toute la largeur de son conteneur. Pour la limiter, passez une classe au composant : elle s'applique à son conteneur (`<SocleInput class="max-w-xs" … />`). `SocleCheckbox` fait exception : plusieurs cases s'alignent dans un conteneur flex.
- **Validation** : les composants affichent l'erreur, ils ne la calculent pas. Le composable [`useFormValidation`](docs/useFormValidation.md) la calcule à partir de règles par champ et fournit l'objet `errors` à passer aux props `error`.
- **Annonce des erreurs** : le message est placé dans une zone `aria-live="polite"`, présente en permanence. Les lecteurs d'écran l'annoncent sans interrompre l'utilisateur.
- **Formulaires classiques** : quand `name` est défini, `SocleSelect` et `SocleDatePicker` rendent un `<input type="hidden">` qui porte la valeur. Ce champ caché est désactivé avec le composant : comme pour un champ natif, sa valeur n'est alors pas envoyée. Le navigateur ne valide jamais un champ caché, d'où la validation côté appelant.
- **Clic sur le label** : pour `SocleSelect` et `SocleDatePicker`, il donne le focus au bouton sans ouvrir la liste ou le calendrier, comme pour un `<select>` natif.

### Libellés et traduction

Les textes internes sont en français par défaut. `SocleDialog` et `SocleDatePicker` acceptent une prop `labels` pour les remplacer en partie ou en totalité :

```vue
<SocleDialog v-model="open" :labels="{ close: 'Close' }" />
```

---

## Styles partagés

### `tailwind.css`

Point d'entrée Tailwind du paquet, à importer dans la feuille CSS de l'application après `@import "tailwindcss";` (voir [Configuration de Tailwind](#configuration-de-tailwind)). Il déclare le `@source` des composants, les [tokens sémantiques](#personnalisation) les utilitaires [`socle-field-box`](#socle-field-box) et [`socle-button*`](#socle-button-socle-button-primary-socle-button-danger). Comme il est compilé avec la feuille de l'application, c'est là que vont les styles calculés par Tailwind : `@utility`, `@apply` et `theme()` y utilisent le thème de l'application, y compris les valeurs redéfinies dans `@theme`.

### `socle.css`

Contient ce qui ne s'exprime pas en utilitaires Tailwind : les animations d'ouverture et de fermeture, le `::backdrop` du dialogue et le CSS Anchor Positioning des popovers. Chaque composant qui en a besoin l'importe, et le bundler ne l'inclut qu'une fois.

Ces styles sont globaux, d'où le préfixe `socle-` sur tous les sélecteurs : `.socle-field`, `.socle-checkbox`, `.socle-dialog`, `.socle-select-trigger`, `.socle-select-listbox`, `.socle-datepicker-trigger`, `.socle-datepicker-popover`, `.socle-popover`, `.socle-popover-body`, `.socle-popover-arrow`, et la variable `--socle-anchor`.

Les animations sont désactivées quand l'utilisateur a demandé à réduire les animations (`prefers-reduced-motion`).

`socle.css` est du CSS pur : n'y mettez ni `@apply` ni `@utility`, qui iraient dans `tailwind.css`. Il est importé par `tailwind.css` avec `layer(components)` : il passe donc après `base` et avant `utilities`, et les utilitaires Tailwind de l'application (`max-w-*`, `p-*`, `w-*`…) posés sur un composant l'emportent sur lui. Ne l'importez pas vous-même : une copie hors couche reprendrait le dessus sur les utilitaires.

### `socle-field-box`

Utilitaire défini dans `tailwind.css` : le cadre d'un champ (bordure, anneau de focus, état d'erreur et survol), partagé par `SocleInput`, `SocleSelect` et `SocleDatePicker`. Pour habiller un contrôle maison comme les champs Socle :

```html
<button class="socle-field-box py-2" :aria-invalid="error ? true : undefined" :disabled="disabled">…</button>

<div class="socle-field-box flex items-center gap-2">
  <input class="flex-1 py-2 outline-none" :aria-invalid="error ? true : undefined" :disabled="disabled" />
</div>
```

Les états se lisent dans le DOM, sans option à passer :

| État | Condition |
| --- | --- |
| Focus | Le cadre est focalisé au clavier (`:focus-visible`, cas d'un `<button>`), ou il contient l'élément focalisé (cas d'un `<input>`). |
| Erreur | `aria-invalid="true"` sur le cadre ou sur un enfant direct. |
| Désactivé | Le cadre ou un enfant direct est `:disabled` : l'effet de survol est supprimé. |

Le focus l'emporte sur le survol. La mise en page (flex, padding vertical, fond, opacité d'un champ désactivé) reste à la charge du composant.

### `socle-button`, `socle-button-primary`, `socle-button-danger`

Utilitaires définis dans `tailwind.css` : les boutons d'action, construits sur les [tokens sémantiques](#personnalisation).

```html
<button type="button" class="socle-button">Annuler</button>
<button type="submit" class="socle-button-primary">Enregistrer</button>
<button type="button" class="socle-button-danger">Supprimer</button>
<button type="button" class="socle-button-link">Voir le détail</button>
```

| Classe | Usage | Apparence |
| --- | --- | --- |
| `socle-button` | Action standard | Bordure, fond `--socle-color-surface`, texte `--socle-color-text-muted` ; fond `--socle-color-surface-hover` au survol. |
| `socle-button-primary` | Action principale | Fond `--socle-color-accent`, texte `--socle-color-on-accent`. |
| `socle-button-danger` | Action destructrice | Fond `--socle-color-danger`, texte `--socle-color-on-accent`. |
| `socle-button-link` | Action discrète | Apparence de lien : sans bordure ni fond, texte `--socle-color-accent-text`, souligné au survol. |

- Chaque classe est complète : elle s'utilise seule (`class="socle-button-primary"`, pas `class="socle-button socle-button-primary"`). Toutes ont la même hauteur et s'alignent côte à côte. Pour placer `socle-button-link` dans une phrase, retirez son padding (`p-0`).
- Focus clavier (`:focus-visible`) : anneau d'accent (de danger pour `socle-button-danger`), décalé sur les boutons pleins.
- `socle-button-link` habille un `<button>` qui déclenche une action. Pour une navigation, utilisez un vrai lien `<a href>` : la classe s'y applique aussi.
- Désactivé : `disabled`, ou `aria-disabled="true"` pour un bouton qui doit rester focalisable (ou un lien `<a>`). Opacité réduite, pas d'effet de survol, curseur `not-allowed`. Avec `aria-disabled`, bloquez vous-même le clic.
- Le bouton est en `inline-flex` avec un `gap` : une icône se place directement à côté du texte.
- Arrondi : `--socle-button-radius`, par défaut celui des petits éléments (`--socle-radius` × 0,75). Pour des boutons en pilule dans tout le projet : `:root { --socle-button-radius: 9999px; }`. Pour un seul bouton, `rounded-full` suffit.
- Taille et espacement se surchargent avec des utilitaires (`px-4 py-2 text-base`, `w-full`…) : les utilitaires Socle sont émis avant ceux de Tailwind. Le survol, lui, a une sélectivité plus forte : pour changer ses couleurs, redéfinissez les tokens sur le bouton ou sur une zone.

## Personnalisation

L'apparence des composants passe par des tokens sémantiques : des variables CSS `--socle-*`, déclarées dans `tailwind.css`. Leurs valeurs par défaut reprennent la palette Tailwind (accent teal, gris slate) et sont posées dans la couche `base` : n'importe quelle règle de l'application les remplace, sans `!important`.

```css
@import "tailwindcss";
@import "socle-ui/tailwind.css";

/* Pour toute l'application */
:root {
  --socle-color-accent: var(--color-indigo-600);
  --socle-color-accent-text: var(--color-indigo-700);
  --socle-radius: 0.25rem;
}

/* Pour une zone : un thème sombre, un encart… */
.dark {
  --socle-color-surface: var(--color-slate-900);
  --socle-color-surface-muted: var(--color-slate-950);
  --socle-color-surface-hover: var(--color-slate-800);
  --socle-color-text: var(--color-slate-100);
  --socle-color-text-muted: var(--color-slate-300);
  --socle-color-text-subtle: var(--color-slate-400);
  --socle-color-placeholder: var(--color-slate-500);
  --socle-color-border: var(--color-slate-600);
  --socle-color-border-strong: var(--color-slate-500);
  --socle-color-border-subtle: var(--color-slate-700);
  --socle-color-accent-text: var(--color-teal-400);
}
```

| Token | Défaut | Rôle |
| --- | --- | --- |
| `--socle-color-accent` | `teal-600` | Option et date sélectionnées, bordure et anneau de focus, onglet actif, tri |
| `--socle-color-accent-text` | `teal-700` | Texte en couleur d'accent sur la surface (date du jour, onglet actif, bouton « Aujourd'hui ») |
| `--socle-color-on-accent` | `white` | Texte posé sur l'accent |
| `--socle-color-danger` | `red-600` | Bordure d'un champ en erreur, message d'erreur, astérisque des champs obligatoires |
| `--socle-color-border` | `slate-300` | Bordure des champs |
| `--socle-color-border-strong` | `slate-400` | Bordure des champs au survol |
| `--socle-color-border-subtle` | `slate-200` | Bordure des panneaux, séparateurs |
| `--socle-color-surface` | `white` | Fond des champs, listes, calendrier, dialogue, popover |
| `--socle-color-surface-muted` | `slate-50` | En-tête du dialogue, champ en lecture seule |
| `--socle-color-surface-hover` | `slate-100` | Survol, option active au clavier |
| `--socle-color-text` | `slate-900` | Texte principal |
| `--socle-color-text-muted` | `slate-600` | Libellés, en-têtes de tableau, onglets inactifs, boutons secondaires |
| `--socle-color-text-subtle` | `slate-500` | Aides, icônes, jours de la semaine |
| `--socle-color-placeholder` | `slate-400` | Texte indicatif, jours hors du mois |
| `--socle-color-backdrop` | `rgb(15 23 42 / 0.4)` | Fond derrière un dialogue modal |
| `--socle-radius` | `0.5rem` | Arrondi des champs, listes et popovers |
| `--socle-button-radius` | `--socle-radius` × 0,75 | Arrondi des boutons `socle-button*` (ex. `9999px` pour des boutons en pilule) |
| `--socle-tabs-bg` | `--socle-color-surface-muted` | Fond du bandeau des onglets (`SocleTabs`) ; les panneaux n'ont pas de fond |
| `--socle-tabs-active-bg` | `--socle-color-surface` | Fond de l'onglet sélectionné (`SocleTabs`) |

Les autres arrondis dérivent de `--socle-radius` : × 0,75 pour les petits éléments (options, boutons, onglets), sauf si `--socle-button-radius` est défini pour les boutons, × 1,5 pour les grandes boîtes (dialogue, calendrier). Un seul réglage suffit donc à rendre l'ensemble plus carré ou plus rond.

Les tokens sont aussi exposés comme couleurs et arrondis Tailwind, pour habiller vos propres éléments dans le même style : `bg-socle-accent`, `text-socle-text-muted`, `border-socle-border`, `ring-socle-accent/50`, `rounded-socle`, `rounded-socle-sm`, `rounded-socle-lg`, `rounded-socle-button`… Ces utilitaires lisent la variable là où ils s'appliquent : une surcharge posée sur un élément vaut pour tout ce qu'il contient.

Vérifiez les contrastes quand vous changez une couleur : `--socle-color-accent-text` et `--socle-color-text-subtle` servent à du petit texte (ratio de 4,5:1 minimum sur `--socle-color-surface`), et `--socle-color-on-accent` doit rester lisible sur `--socle-color-accent`.

## Organisation du projet

```
index.ts              Point d'entrée : exporte les composants, les composables et la version
SocleField.vue        Habillage commun des champs
SocleInput.vue
SocleSelect.vue
SocleDatePicker.vue
SocleCheckbox.vue
SocleDialog.vue
SoclePopover.vue      Panneau flottant ancré (popover + anchor positioning)
SocleTabs.vue         Onglets (tablist / tabpanel)
SocleTab.vue          Un onglet de SocleTabs : libellé et contenu du panneau
useDialog.ts          Composable : ouvre une SocleDialog et attend sa réponse
useFormValidation.ts  Composable de validation de formulaire et règles courantes
tailwind.css          Point d'entrée Tailwind : @source des composants, tokens --socle-*, utilitaires socle-field-box et socle-button*
socle.css             Styles globaux en CSS pur (animations, ancrage), importé par tailwind.css dans la couche components
docs/                 Documentation : un fichier par composant ou composable
assets/               Logo : seul (logo.svg), avec le nom (logo-wordmark.svg), icône d'application (logo-app.svg)
demo/                 Application d'exemple (Vite + Vue 3 + Tailwind)
```

### Conventions

- **Code** : chaque composant documente son usage dans un commentaire en tête de fichier.
- **Langue** : les textes et les commentaires sont en français.
- **Accessibilité** : rôles ARIA, navigation clavier complète et annonces des erreurs.
- **Version** : à chaque publication, la constante `version` de `index.ts` change avec le champ `version` de `package.json`.
- **Éléments natifs** : on s'appuie sur ce que le navigateur sait faire (`<dialog>`, `popover`, anchor positioning) plutôt que de le réimplémenter en JavaScript.
