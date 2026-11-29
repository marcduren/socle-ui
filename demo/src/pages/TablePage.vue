<script setup lang="ts">
import { computed, ref } from 'vue'
import { SocleTableHead, sortRows, type TableColumn, type TableSort } from 'socle-ui'
import { card } from '../shared'

interface Order {
  id: number
  ref: string
  client: string
  date: string
  amount: number | null
}

const orders: Order[] = [
  { id: 1, ref: 'CMD-2026-0042', client: 'Boulangerie Martin', date: '2026-11-24', amount: 1250.5 },
  { id: 2, ref: 'CMD-2026-0007', client: 'Élise Dupont', date: '2026-02-03', amount: 89.9 },
  { id: 3, ref: 'CMD-2026-0118', client: 'atelier Zébulon', date: '2026-07-14', amount: 12000 },
  { id: 4, ref: 'CMD-2026-0009', client: 'Café du Port', date: '2025-12-31', amount: null },
  { id: 5, ref: 'CMD-2026-0100', client: 'Éditions Lumière', date: '2026-09-01', amount: 430 },
]

const columns: TableColumn<Order>[] = [
  { name: 'ref', label: 'Référence', type: 'string', sortable: true, width: 150 },
  { name: 'client', label: 'Client', type: 'string', sortable: true, width: 220, minWidth: 100 },
  { name: 'date', label: 'Date', type: 'date', sortable: true, width: 120 },
  { name: 'amount', label: 'Montant', type: 'number', sortable: true, width: 130 },
  { name: 'note', label: 'Remarque', width: 200, resizable: false },
]

const sort = ref<TableSort | null>({ name: 'date', direction: 'desc' })
const widths = ref<Record<string, number>>({})
const sortedOrders = computed(() => sortRows(orders, columns, sort.value))

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })
const amountFormat = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return dateFormat.format(new Date(y!, m! - 1, d))
}
</script>

<template>
  <section :class="card">
    <div class="overflow-x-auto rounded-socle border border-socle-border-subtle">
      <table class="border-collapse text-sm">
        <thead class="border-b border-socle-border-subtle bg-socle-surface-muted">
          <SocleTableHead
            v-model:sort="sort"
            v-model:widths="widths"
            :columns="columns"
            storage-key="socle-demo-table-widths"
          />
        </thead>
        <tbody>
          <tr v-for="o in sortedOrders" :key="o.id" class="border-b border-socle-border-subtle last:border-0">
            <td class="truncate px-3 py-2 font-mono text-xs">{{ o.ref }}</td>
            <td class="truncate px-3 py-2">{{ o.client }}</td>
            <td class="truncate px-3 py-2">{{ formatDate(o.date) }}</td>
            <td class="truncate px-3 py-2 text-right tabular-nums">
              {{ o.amount === null ? '—' : amountFormat.format(o.amount) }}
            </td>
            <td class="truncate px-3 py-2 text-socle-text-subtle">Colonne non triable, largeur fixe</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
      <div>
        <h2 class="mb-1.5 font-medium text-socle-text-muted">v-model:sort</h2>
        <pre class="overflow-x-auto rounded-socle bg-slate-900 p-3 text-xs text-slate-100 ring-1 ring-socle-border-subtle">{{ JSON.stringify(sort) }}</pre>
      </div>
      <div>
        <div class="mb-1.5 flex items-center justify-between gap-2">
          <h2 class="font-medium text-socle-text-muted">v-model:widths <span class="font-normal text-socle-text-subtle">(mémorisé dans localStorage)</span></h2>
          <button
            type="button"
            class="cursor-pointer rounded-socle-sm px-1.5 text-xs text-socle-accent-text hover:underline disabled:cursor-default disabled:text-socle-text-subtle disabled:no-underline"
            :disabled="Object.keys(widths).length === 0"
            @click="widths = {}"
          >
            Réinitialiser
          </button>
        </div>
        <pre class="overflow-x-auto rounded-socle bg-slate-900 p-3 text-xs text-slate-100 ring-1 ring-socle-border-subtle">{{ JSON.stringify(widths) }}</pre>
      </div>
    </div>
  </section>
</template>
