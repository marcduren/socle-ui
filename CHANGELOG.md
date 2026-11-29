# Journal des modifications

Les changements notables de socle-ui sont consignés ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet applique le [versionnage sémantique](https://semver.org/lang/fr/). Avant la 1.0.0, un changement incompatible fait passer la version mineure (0.1 → 0.2).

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
