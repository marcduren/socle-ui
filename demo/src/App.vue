<script setup lang="ts">
/*
  Démo : une page par famille de composants, avec une barre latérale de navigation.
  Routage minimal par l'ancre de l'URL (#/formulaire…) : pas de dépendance à vue-router,
  les liens sont de vrais <a href>, et l'historique du navigateur (précédent / suivant) fonctionne.
*/
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import ButtonsPage from './pages/ButtonsPage.vue'
import DialogsPage from './pages/DialogsPage.vue'
import FormPage from './pages/FormPage.vue'
import PopoversPage from './pages/PopoversPage.vue'
import TablePage from './pages/TablePage.vue'
import TabsPage from './pages/TabsPage.vue'
import { SocleSelect } from 'socle-ui'
import { accentOptions, appearance, motionOptions, radiusOptions, themeOptions } from './theme'

interface Page {
  path: string
  label: string
  intro: string
  component: Component
  /** Composants présentés : un lien vers la documentation de chacun (nom, ou libellé et adresse). */
  docs: (string | { label: string; href: string })[]
  /** Tracé SVG de l'icône (viewBox 0 0 20 20). */
  icon: string
}

const repoUrl = 'https://github.com/marcduren/socle-ui'

const pages: Page[] = [
  {
    path: 'formulaire',
    docs: ['SocleInput', 'SocleSelect', 'SocleDatePicker', 'SocleField'],
    label: 'Formulaire',
    intro: 'SocleInput, SocleSelect, SocleDatePicker et SocleField : validation, affichage du v-model et des données envoyées.',
    component: FormPage,
    icon: 'M4.5 3.5h11v13h-11z M7 7h6 M7 10h6 M7 13h3.5',
  },
  {
    path: 'boutons',
    docs: [{ label: 'socle-button', href: `${repoUrl}#socle-button-socle-button-primary-socle-button-danger` }],
    label: 'Boutons',
    intro: 'Utilitaires socle-button, socle-button-primary et socle-button-danger : variantes, icônes, tailles, arrondi (--socle-button-radius) et désactivation.',
    component: ButtonsPage,
    icon: 'M6.5 6.5h7a3.5 3.5 0 0 1 0 7h-7a3.5 3.5 0 0 1 0-7z M8 10h4',
  },
  {
    path: 'popovers',
    docs: ['SoclePopover'],
    label: 'Popovers',
    intro: 'API Popover et CSS Anchor Positioning : clic extérieur ou Échap pour fermer. Quand la place manque, le panneau se retourne et la flèche suit (requêtes de conteneur ancré).',
    component: PopoversPage,
    icon: 'M3.5 4.5h13v8h-7l-3 3v-3h-3z',
  },
  {
    path: 'onglets',
    docs: ['SocleTabs'],
    label: 'Onglets',
    intro: "Flèches, Début / Fin pour changer d'onglet. Cherchez « Colissimo » avec Ctrl+F : l'onglet Livraison s'ouvre tout seul (hidden=\"until-found\").",
    component: TabsPage,
    icon: 'M3.5 16.5v-10h5v-3h8v13z M8.5 6.5h8',
  },
  {
    path: 'tableau',
    docs: ['SocleTable', 'SocleHeadRow'],
    label: 'Tableau',
    intro: "Cliquez sur un en-tête pour trier ; faites glisser le bord droit d'un en-tête pour redimensionner la colonne (double-clic : largeur initiale). Au clavier : Tab jusqu'à la poignée, puis ← / →.",
    component: TablePage,
    icon: 'M3.5 4.5h13v11h-13z M3.5 8.5h13 M8.5 8.5v7',
  },
  {
    path: 'dialogues',
    docs: ['SocleDialog'],
    label: 'Boîtes de dialogue',
    intro: 'Faites glisser le titre pour déplacer la boîte ; double-cliquez dessus pour la recentrer.',
    component: DialogsPage,
    icon: 'M3.5 4.5h13v11h-13z M3.5 7.5h13 M12.5 11.5h2',
  },
]

/** Documentation d'un composant sur GitHub, ou lien donné tel quel. */
const docLink = (doc: Page['docs'][number]) =>
  typeof doc === 'string' ? { label: doc, href: `${repoUrl}/blob/master/docs/${doc}.md` } : doc

/* ---------- Routage par l'ancre ---------- */
const pathFromHash = () => location.hash.replace(/^#\/?/, '')
const path = ref(pathFromHash())
const current = computed(() => pages.find((p) => p.path === path.value) ?? pages[0]!)

const heading = ref<HTMLElement | null>(null)

function onHashChange() {
  path.value = pathFromHash()
}

// Changement de page : retour en haut, et focus sur le titre pour que les lecteurs d'écran
// annoncent la nouvelle page (comme lors d'un vrai chargement).
watch(current, async (page) => {
  document.title = `${page.label} — Socle`
  await nextTick()
  window.scrollTo({ top: 0 })
  heading.value?.focus()
})

onMounted(() => {
  window.addEventListener('hashchange', onHashChange)
  document.title = `${current.value.label} — Socle`
})
onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))
</script>

<template>
  <div class="md:flex">
    <!-- ===================== Barre latérale ===================== -->
    <aside
      class="sticky top-0 z-10 border-b border-socle-border-subtle bg-socle-surface md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-e md:border-b-0"
    >
      <div class="px-5 pt-4 pb-2 md:pt-6 md:pb-5">
        <a href="#/" class="flex items-center gap-2.5 font-[Space_Grotesk,sans-serif] text-xl font-semibold tracking-tight outline-none focus-visible:underline">
          <svg class="size-7" viewBox="0 0 64 64" aria-hidden="true">
            <rect x="22" y="8" width="20" height="13" rx="3" fill="#3b82f6" />
            <rect x="14" y="25" width="36" height="13" rx="3" fill="currentColor" opacity=".55" />
            <rect x="6" y="42" width="52" height="14" rx="3" fill="currentColor" />
          </svg>
          <span>socle<span class="text-socle-text-subtle">-ui</span></span>
        </a>
        <p class="hidden text-sm text-socle-text-subtle md:block">Démo des composants</p>
      </div>

      <nav aria-label="Pages de la démo">
        <ul class="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
          <li v-for="page in pages" :key="page.path" class="shrink-0">
            <a
              :href="`#/${page.path}`"
              :aria-current="page === current ? 'page' : undefined"
              class="flex items-center gap-2.5 rounded-socle-sm px-2.5 py-2 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-socle-accent/50"
              :class="page === current ? 'bg-socle-accent/10 text-socle-accent-text' : 'text-socle-text-muted hover:bg-socle-surface-hover hover:text-socle-text'"
            >
              <svg
                class="size-4 shrink-0"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="page.icon" />
              </svg>
              {{ page.label }}
            </a>
          </li>
        </ul>
      </nav>

      <!-- Apparence : chaque réglage redéfinit des tokens --socle-* (voir style.css). -->
      <section aria-labelledby="appearance-title" class="hidden gap-3 border-t border-socle-border-subtle px-5 py-5 text-sm md:mt-auto md:grid">
        <h2 id="appearance-title" class="font-medium text-socle-text-muted">Apparence</h2>
        <SocleSelect v-model="appearance.theme" label="Thème" :options="themeOptions" />
        <SocleSelect v-model="appearance.accent" label="Accent" :options="accentOptions" />
        <SocleSelect v-model="appearance.radius" label="Arrondi" :options="radiusOptions" />
        <SocleSelect v-model="appearance.motion" label="Animations" :options="motionOptions" />
      </section>
    </aside>

    <!-- ===================== Page ===================== -->
    <main class="min-w-0 flex-1 px-6 py-8 md:px-10 md:py-10">
      <div class="mx-auto max-w-5xl">
        <header class="mb-6">
          <h1 ref="heading" tabindex="-1" class="text-2xl font-semibold outline-none">{{ current.label }}</h1>
          <p class="mt-1 max-w-3xl text-sm text-socle-text-muted">{{ current.intro }}</p>
          <p class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span class="text-socle-text-subtle">Documentation :</span>
            <a
              v-for="link in current.docs.map(docLink)"
              :key="link.href"
              :href="link.href"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1 rounded-socle-sm font-medium text-socle-accent-text underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-socle-accent/50"
            >
              {{ link.label }}
              <svg class="size-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M11 4.5h4.5V9 M15.5 4.5 9 11 M13.5 12v3.5h-9v-9H8" />
              </svg>
              <span class="sr-only">(GitHub, nouvel onglet)</span>
            </a>
          </p>
        </header>

        <!-- KeepAlive : chaque page garde son état (tri, onglet, popover…) quand on la quitte. -->
        <KeepAlive>
          <component :is="current.component" :key="current.path" />
        </KeepAlive>
      </div>
    </main>
  </div>
</template>
