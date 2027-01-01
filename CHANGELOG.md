# Journal des modifications

Les changements notables de socle-ui sont consignés ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet applique le [versionnage sémantique](https://semver.org/lang/fr/). Avant la 1.0.0, un changement incompatible fait passer la version mineure (0.1 → 0.2).

## [0.18.0] - 2027-01-01

### Ajouté

- `SocleCheckbox` : case à cocher native avec libellé, aide et erreur. v-model booléen, ou tableau pour un groupe de cases ; prop `indeterminate` pour l'état mixte. Voir [SocleCheckbox](docs/SocleCheckbox.md).
- Démo, page « Formulaire » : conditions à accepter et groupe de cases « Notifications ».
- `useDialog` : composable qui ouvre une `SocleDialog` et attend sa réponse (`await dialog.open(données)`, `dialog.close(réponse)`). Une fermeture sans réponse (✕, `Échap`, clic sur le fond) donne `undefined`. Voir [useDialog](docs/useDialog.md).
- Démo, page « Boîtes de dialogue » : la confirmation utilise `useDialog`.

## [0.17.0] - 2026-12-28

### Ajouté

- `SocleTab` : un onglet de `SocleTabs`, écrit comme une balise. Props `value`, `label` et `disabled` ; slot par défaut pour le contenu du panneau, slot `label` pour personnaliser le libellé ; `class` et les autres attributs sont posés sur le bouton de l'onglet.

### Modifié

- **Incompatible** : `SocleTabs` reçoit ses onglets sous forme de balises `SocleTab` dans son slot, et non plus par la prop `tabs`. Voir [Migration](docs/SocleTabs.md#migration-depuis-la-prop-tabs).

### Supprimé

- `SocleTabs` : prop `tabs`, slot `tab`, slots nommés d'après la valeur d'un onglet, et type `TabItem`.

### Corrigé

- `SocleTabs` : un v-model passant du premier onglet à une valeur inconnue n'était pas remis sur l'onglet affiché.

## [0.16.2] - 2026-12-22

### Corrigé

- `SocleDatePicker` : avec un `label`, la date choisie n'était pas annoncée par les lecteurs d'écran (le nom du bouton se réduisait au libellé). Elle fait maintenant partie du nom accessible du bouton.
- `SocleDatePicker` : quand un bouton de navigation (mois, année) se désactivait à la limite `min` ou `max`, le focus était perdu et `Échap` ne fermait plus le calendrier. Le bouton garde maintenant le focus (`aria-disabled` au lieu de `disabled`).
- `SoclePopover` : en mode `persistent`, `Échap` ne fermait pas le panneau quand le focus était sur le bouton déclencheur, ce qui est le cas juste après l'ouverture. Les `props` du slot `trigger` contiennent désormais aussi `onKeydown`.
- `SocleSelect` : retaper rapidement la même lettre passe bien à l'option suivante qui commence par cette lettre, sans attendre 500 ms entre deux frappes.
- `SocleInput` : avec `.trim`, les espaces de début et de fin sont retirés du texte affiché à la fin de la saisie, comme avec le `v-model` natif. Un envoi de formulaire classique les transmettait.

## [0.16.1] - 2026-12-22

### Corrigé

- `useFormValidation` : `focusFirstError()` ne donnait le focus à rien quand le premier élément `aria-invalid="true"` était un cadre non focalisable (`role="group"`), comme celui de `SocleTimeInput` (socle-ui-extra). Le focus va maintenant au premier contrôle focalisable de ce cadre.

## [0.16.0] - 2026-12-13

### Supprimé

- `fieldBoxClass()`, le type `FocusMode` et l'export `socle-ui/classes` (fichier `classes.ts`), dépréciés depuis l'arrivée de l'utilitaire `socle-field-box`. Remplacer `:class="fieldBoxClass(…)"` par `class="socle-field-box"`, avec `aria-invalid="true"` pour l'erreur et `disabled` pour la désactivation, sur le cadre ou un enfant direct. Voir [`socle-field-box`](README.md#socle-field-box).

## [0.15.1] - 2026-12-12

### Modifié

- `SocleTabs` : espace de 4 px (`gap-1`) entre les onglets, en disposition horizontale comme verticale.

## [0.15.0] - 2026-12-11

### Ajouté

- `SocleTabs` : champ facultatif `class` de `TabItem`, posé sur le bouton de l'onglet. Il permet notamment de colorer un onglet seul en y redéfinissant `--socle-color-accent` et `--socle-color-accent-text`. Voir [SocleTabs](docs/SocleTabs.md#couleur-dun-onglet).
- Démo, page « Onglets » : les onglets Livraison, Facturation et Archives ont chacun leur couleur, en thème clair comme en thème sombre ; l'onglet sélectionné a un fond teinté de sa couleur.

## [0.14.0] - 2026-12-09

### Ajouté

- `SocleTabs` : variables `--socle-tabs-bg` (fond du bandeau des onglets, par défaut `--socle-color-surface-muted`) et `--socle-tabs-active-bg` (fond de l'onglet sélectionné, par défaut `--socle-color-surface`), exposées à Tailwind (`bg-socle-tabs-bg`, `bg-socle-tabs-active-bg`). Les panneaux n'ont pas de fond.

### Modifié

- `SocleTabs` : le bandeau des onglets a un fond et une marge intérieure à gauche et en haut (et en bas en vertical) ; l'onglet sélectionné a son propre fond. L'indicateur de l'onglet sélectionné passe de 2 à 3 px.

## [0.13.0] - 2026-12-05

### Ajouté

- Composable `useFormValidation(values, rules, options?)`, exporté par `socle-ui` : valide un formulaire à partir de règles par champ et renvoie `errors` (objet réactif à passer aux props `error`), `validate()`, `validateField()`, `clearErrors()` et `focusFirstError()`. Un champ déjà validé est revalidé quand sa valeur change, pour que l'erreur disparaisse dès qu'elle est corrigée. Règles fournies : `required`, `email`, `pattern`, `minLength`, `maxLength`, `min`, `max`, avec des messages par défaut en français. Types `ValidationRule`, `ValidationRules`, `ValidationErrors`, `FormValidationOptions`. Voir [useFormValidation](docs/useFormValidation.md).
- Démo, page « Formulaire » : la validation passe par `useFormValidation`, et le focus va au premier champ en erreur après un envoi refusé.

## [0.12.0] - 2026-12-04

### Ajouté

- Export `version` (`import { version } from 'socle-ui'`) : la version du paquet sous forme de chaîne (`'0.12.0'`), pour l'afficher ou la journaliser.

## [0.11.2] - 2026-12-03

### Corrigé

- `SocleInput`, `SocleSelect`, `SocleDatePicker` : une classe d'arrondi posée sur le composant (`<SocleInput class="rounded-full">`) s'applique au cadre du champ. Elle arrivait sur le conteneur extérieur (libellé, cadre, message), sans effet visible. Le conteneur porte désormais l'arrondi par défaut (`--socle-radius`, couche `components`) et le cadre `socle-field-box` en hérite.

## [0.11.1] - 2026-12-03

### Corrigé

- `SocleInput`, `SocleSelect`, `SocleDatePicker` : une classe de largeur posée sur le composant (`<SocleDatePicker class="w-80">`) est de nouveau respectée. Le `w-full` codé en dur sur le conteneur de `SocleField` l'emportait ; la largeur par défaut (100 %) passe dans `socle.css` (classe `socle-field`, couche `components`), sous les utilitaires de l'application.

## [0.11.0] - 2026-12-03

### Ajouté

- Utilitaire `socle-button-link` : bouton d'action discrète en apparence de lien (sans bordure ni fond, texte `--socle-color-accent-text`, souligné au survol). Même hauteur que les autres `socle-button*`, mêmes états de focus et de désactivation. Voir [`socle-button`](README.md#socle-button-socle-button-primary-socle-button-danger).
- `SocleDialog` : prop `maxHeight` (chaîne CSS, par défaut `'40rem'`), hauteur maximale de la boîte, toujours plafonnée à la hauteur de la fenêtre moins 2rem. Au-delà, le contenu défile entre le titre et le pied. Le comportement par défaut ne change pas.

## [0.10.0] - 2026-12-02

### Ajouté

- `SocleSelect` : slot `prefix`, affiché dans le bouton avant le libellé, comme celui de `SocleInput`. Il reçoit `{ option }`, l'option choisie (ou `null`), pour afficher une icône qui suit la valeur.

## [0.9.0] - 2026-12-01

### Retiré

- Les tableaux quittent socle-ui pour un paquet à part, [socle-ui-table](https://github.com/marcduren/socle-ui-table), qui les reprend à l'identique (0.1.0) : `SocleTable`, `SocleHeadRow`, `SocleRow`, `SocleCell`, l'alias déprécié `SocleTableHead`, `sortRows()`, `filterRows()`, `sumColumn()`, les types `TableColumn`, `TableSort`, `SortDirection`, `ColumnType`, `CellAlign`, l'export `socle-ui/table`, la documentation (`docs/SocleTable.md`, `docs/SocleHeadRow.md`) et la page « Tableau » de la démo.
- `tailwind.css` ne définit plus `text-socle-table` (token `--socle-table-font-size`), ni `socle.css` la classe `socle-table-resizing` : socle-ui-table les apporte avec son propre `tailwind.css`.

### Migration

Installer socle-ui-table, ajouter `@import "socle-ui-table/tailwind.css";` après `@import "socle-ui/tailwind.css";`, et importer les tableaux depuis `socle-ui-table` au lieu de `socle-ui` (`socle-ui/table` devient `socle-ui-table/table`). Le guide [INTEGRATION.md de socle-ui-table](https://github.com/marcduren/socle-ui-table/blob/master/INTEGRATION.md#7-migrer-depuis-les-tableaux-de-socle-ui) détaille chaque import.

## [0.8.0] - 2026-12-01

### Ajouté

- `filterRows(rows, columns, query, columnNames?, locale?)`, exportée par `socle-ui` : filtre les lignes d'un tableau selon un texte de recherche. La recherche ignore la casse, les accents et les espaces en début et en fin. Elle porte sur les colonnes nommées dans `columnNames`, ou sur toutes les colonnes sans ce paramètre, et lit la valeur comme `sortRows()` (`column.value`, sinon `row[name]`). Une recherche vide renvoie toutes les lignes. La fonction renvoie un nouveau tableau.
- `sumColumn(rows, columns, columnName)`, exportée par `socle-ui` : somme des valeurs d'une colonne, pour une ligne de total par exemple. Les nombres écrits en texte sont pris en compte (`"1 234,5"`), et les valeurs vides ou non numériques sont ignorées. Une colonne inconnue donne `0`. Voir [Recherche et total](docs/SocleTable.md#recherche-et-total--filterrows-sumcolumn).
- Token `--socle-table-font-size` : taille du texte de `SocleTable` (cellules, en-têtes, titre) et de `SocleHeadRow`, par défaut `text-sm`. Il se pose sur `:root` ou sur un seul tableau (`style="--socle-table-font-size: var(--text-xs)"`) ; l'interligne suit la taille. Exposé à Tailwind comme `text-socle-table`.
- Démo, page « Tableau » : le filtre utilise `filterRows()`, un total des montants filtrés (`sumColumn()`) s'affiche sous le tableau, et un choix « Taille du texte » règle `--socle-table-font-size` sur ce seul tableau.

## [0.7.1] - 2026-11-30

### Corrigé

- `SocleDialog` non modal : Échap ne ferme plus la boîte en même temps que la liste d'un `SocleSelect`, le calendrier d'un `SocleDatePicker` ou un `SoclePopover` ouvert à l'intérieur. Le premier Échap ferme l'élément ouvert, le suivant ferme la boîte.

## [0.7.0] - 2026-11-30

### Modifié

- `socle.css` est importé par `tailwind.css` dans la couche `components` (`@import "./socle.css" layer(components);`) et non plus par chaque composant. Les utilitaires Tailwind de l'application (`max-w-*`, `p-*`, `w-*`, `overflow-*`…) posés sur un `SoclePopover`, un calendrier ou un dialogue l'emportent désormais sur les styles Socle, ce qui n'était pas le cas quand ils étaient hors couche.
- Les composants n'importent plus `socle.css` : l'import de `socle-ui/tailwind.css`, déjà obligatoire, suffit. Une application qui importait `socle-ui/socle.css` elle-même doit retirer cet import (une copie hors couche reprendrait le dessus sur les utilitaires).

## [0.6.0] - 2026-11-30

### Ajouté

- `SocleTable`, `SocleRow` et `SocleCell` : tableau complet. `SocleTable` pose le conteneur défilant, le `<table>`, les en-têtes (`SocleHeadRow`, dont il reprend les props et les `v-model`) et le corps ; props `caption`, `captionVisible`, `striped`, `hover`, `dense` ; slot `empty` affiché quand il n'y a aucune ligne. `SocleRow` est une ligne (`selected` la teinte). `SocleCell` est une cellule, ou un en-tête de ligne avec `header` ; elle s'aligne selon le type de sa colonne (`number` à droite), `align` l'impose, `wrap` évite la troncature. Type `CellAlign` exporté. Voir [SocleTable](docs/SocleTable.md).
- Démo : la page « Tableau » utilise ces composants, avec un filtre (état vide), une colonne de sélection et les réglages « Lignes alternées », « Resserré » et « Remarques sur plusieurs lignes ».

### Modifié

- `SocleTableHead` est renommé `SocleHeadRow` (fichier `SocleHeadRow.vue`, documentation [docs/SocleHeadRow.md](docs/SocleHeadRow.md)). Ses props, `v-model` et slots ne changent pas.

### Déprécié

- `SocleTableHead` reste exporté par `socle-ui` comme alias de `SocleHeadRow`, jusqu'à une prochaine version. L'import direct du fichier (`socle-ui/SocleTableHead.vue`) ne fonctionne plus : importer `socle-ui/SocleHeadRow.vue`.

## [0.5.0] - 2026-11-30

### Ajouté

- `SocleSelect` : groupes d'options, équivalents de `<optgroup>`. Un élément `{ label, options, disabled? }` dans `options` affiche ses options sous un intitulé ; `disabled` sur le groupe désactive toutes ses options. Types `SelectGroup` et `SelectItem` exportés. Voir [Groupes d'options](docs/SocleSelect.md#groupes-doptions).
- Démo : les pays sont regroupés par continent, avec un groupe désactivé.

### Modifié

- `SocleSelect` : la prop `options` est typée `SelectItem<T>[]` au lieu de `SelectOption<T>[]`. Un tableau de `SelectOption` reste accepté tel quel.

## [0.4.2] - 2026-11-29

### Ajouté

- Démo : réglage « Animations » dans le bloc « Apparence ». « Réduites » simule `prefers-reduced-motion: reduce` (transitions et animations coupées) ; le choix est gardé avec les autres.

## [0.4.1] - 2026-11-29

### Ajouté

- Démo : page « Boutons » (variantes, icônes, tailles, réglage de `--socle-button-radius`, `aria-disabled`, barre d'actions).

## [0.4.0] - 2026-11-29

### Ajouté

- Utilitaires `socle-button` (standard), `socle-button-primary` (action principale) et `socle-button-danger` (action destructrice), définis dans `tailwind.css` et construits sur les tokens sémantiques. Focus clavier, survol et désactivation (`disabled` ou `aria-disabled="true"`) sont gérés. Leur arrondi se règle avec le token `--socle-button-radius` (utilitaire `rounded-socle-button`), par défaut `--socle-radius` × 0,75. Voir [`socle-button`](README.md#socle-button-socle-button-primary-socle-button-danger).

### Modifié

- Démo : les boutons utilisent ces utilitaires ; les constantes `btn*` de `demo/src/shared.ts` sont retirées.

## [0.3.0] - 2026-11-29

### Ajouté

- `SocleTableHead` : prop `storageKey`, qui mémorise les largeurs des colonnes dans `localStorage` et les relit au montage. L'écriture se fait à la fin d'un glisser, pas à chaque mouvement. Voir [Mémoriser les largeurs](docs/SocleHeadRow.md#mémoriser-les-largeurs).

