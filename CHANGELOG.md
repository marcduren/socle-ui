# Journal des modifications

Les changements notables de socle-ui sont consignés ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet applique le [versionnage sémantique](https://semver.org/lang/fr/). Avant la 1.0.0, un changement incompatible fait passer la version mineure (0.1 → 0.2).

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

## [0.2.2] - 2026-11-29

### Modifié

- Démo : elle n'utilise plus que les tokens sémantiques. Un bloc « Apparence » dans la barre latérale règle en direct le thème (clair, sombre ou selon le système), l'accent et l'arrondi.

## [0.2.1] - 2026-11-29

### Ajouté

- Tokens sémantiques, déclarés dans `tailwind.css` : `--socle-color-accent`, `--socle-color-accent-text`, `--socle-color-on-accent`, `--socle-color-danger`, `--socle-color-border`, `--socle-color-border-strong`, `--socle-color-border-subtle`, `--socle-color-surface`, `--socle-color-surface-muted`, `--socle-color-surface-hover`, `--socle-color-text`, `--socle-color-text-muted`, `--socle-color-text-subtle`, `--socle-color-placeholder`, `--socle-color-backdrop` et `--socle-radius`. Ils se redéfinissent sur `:root` ou sur une zone (thème sombre). Voir [Personnalisation](README.md#personnalisation).
- Utilitaires Tailwind correspondants : `bg-socle-accent`, `text-socle-text-muted`, `rounded-socle`, `rounded-socle-sm`, `rounded-socle-lg`…

### Modifié

- Tous les composants et `socle-field-box` utilisent ces tokens au lieu des couleurs `teal`, `slate`, `red` et `white` écrites en dur. L'apparence par défaut est inchangée, à quelques nuances près :
  - les libellés de `SocleField` et les en-têtes de `SocleTableHead` passent de `slate-700` à `slate-600` (`--socle-color-text-muted`) ;
  - la bordure d'un champ en erreur passe de `red-500` à `red-600` (`--socle-color-danger`) ;
  - l'arrondi du bouton de tri de `SocleTableHead` passe de 0,25 à 0,375 rem.

## [0.2.0] - 2026-11-29

### Ajouté

- `tailwind.css` : point d'entrée Tailwind à importer dans la feuille de l'application (`@import "socle-ui/tailwind.css";`). Il déclare le `@source` des composants, avec un chemin relatif au paquet, et définit l'utilitaire `socle-field-box`.
- Utilitaire `socle-field-box` : le cadre des champs. Il est compilé avec la feuille de l'application et suit donc son thème. Les états se lisent dans le DOM : focus (`:focus-visible`, `:has(:focus)`), erreur (`aria-invalid="true"`) et désactivation (`:disabled`), sur le cadre ou un enfant direct.

### Modifié

- **Incompatible** : l'import de `tailwind.css` est obligatoire. La seule directive `@source "../node_modules/socle-ui";` génère les classes des composants, mais pas `socle-field-box` : les champs s'affichent sans bordure. Voir l'[étape 4 du guide d'intégration](INTEGRATION.md#4-configurer-tailwind).
- `SocleInput`, `SocleSelect` et `SocleDatePicker` utilisent `socle-field-box`. Le style de focus l'emporte désormais sur celui du survol.

### Déprécié

- `fieldBoxClass()` (`socle-ui/classes`) : il renvoie `'socle-field-box'` et ignore ses options. Utilisez directement la classe `socle-field-box`.

## [0.1.10] - 2026-11-28

### Modifié

- Logo : accent bleu, nom « socle-ui » en tracés (`assets/logo-wordmark.svg`) et icône d'application.

## [0.1.9] - 2026-11-28

### Ajouté

- Logo « Strates » (`assets/logo.svg`), repris dans le README, le favicon et la barre latérale de la démo.

## [0.1.8] - 2026-11-28

### Modifié

- Démo : une page par famille de composants, avec barre latérale de navigation et liens vers la documentation de chaque composant.

## [0.1.7] - 2026-11-28

### Ajouté

- `SocleTabs` : onglets accessibles ; les panneaux masqués utilisent `hidden="until-found"` et restent trouvables par la recherche du navigateur.
- Documentation : un fichier par composant dans [`docs/`](docs/).

### Modifié

- Références du dépôt mises à jour (`composants-socle` devient `socle-ui`) dans `package.json` et `INTEGRATION.md`.

## [0.1.6] - 2026-11-27

### Modifié

- **Incompatible** : le paquet npm `socle` est renommé `socle-ui`. Les imports deviennent `from 'socle-ui'`.

## [0.1.5] - 2026-11-26

### Ajouté

- Licence MIT et métadonnées du paquet, en vue de la publication sur npm ; installation depuis le registre documentée.

## [0.1.4] - 2026-11-26

### Ajouté

- `SoclePopover` : panneau flottant ancré (attribut `popover`, CSS Anchor Positioning).

## [0.1.3] - 2026-11-26

### Modifié

- `SocleTableHead` : largeur minimale par défaut portée de 48 à 80 px, pour ne plus couper l'en-tête d'une colonne triable.

### Corrigé

- `SocleTableHead` : Échap pendant un redimensionnement rend `v-model:widths` tel qu'il était, au lieu d'y laisser une entrée à la largeur de départ.

## [0.1.2] - 2026-11-26

### Ajouté

- `SocleTableHead` (et `table.ts`) : en-têtes de tableau redimensionnables et triables.

## [0.1.1] - 2026-11-26

### Corrigé

- `SocleSelect` : suppression du passage implicite de Espace à Entrée dans le `switch` du clavier (erreur TypeScript TS7029).

## [0.1.0] - 2026-11-26

Première version.

### Ajouté

- Composants `SocleSelect`, `SocleInput`, `SocleDialog`, `SocleDatePicker` et `SocleField` (habillage commun des champs).
- Styles regroupés dans `socle.css` et `classes.ts`.
- Démo (Vite, Vue 3, Tailwind), README et guide d'intégration ([`INTEGRATION.md`](INTEGRATION.md)).

[0.8.0]: https://github.com/marcduren/socle-ui/compare/v0.7.1...v0.8.0
[0.6.0]: https://github.com/marcduren/socle-ui/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/marcduren/socle-ui/compare/v0.4.2...v0.5.0
[0.4.2]: https://github.com/marcduren/socle-ui/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/marcduren/socle-ui/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/marcduren/socle-ui/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/marcduren/socle-ui/compare/v0.2.2...v0.3.0
[0.2.2]: https://github.com/marcduren/socle-ui/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/marcduren/socle-ui/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/marcduren/socle-ui/compare/v0.1.10...v0.2.0
[0.1.10]: https://github.com/marcduren/socle-ui/compare/v0.1.9...v0.1.10
[0.1.9]: https://github.com/marcduren/socle-ui/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/marcduren/socle-ui/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/marcduren/socle-ui/compare/v0.1.6...v0.1.7
[0.1.6]: https://github.com/marcduren/socle-ui/compare/v0.1.5...v0.1.6
[0.1.5]: https://github.com/marcduren/socle-ui/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/marcduren/socle-ui/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/marcduren/socle-ui/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/marcduren/socle-ui/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/marcduren/socle-ui/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/marcduren/socle-ui/releases/tag/v0.1.0
