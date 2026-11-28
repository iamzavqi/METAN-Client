<script lang="ts" setup>
import { formatMoney, formatNumber } from "~/utils/format";
import type { SkladStock } from "~/types/store/sklad.type";

const props = defineProps<{ stocks: SkladStock[] }>();

const search = ref("");

const filteredStocks = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return props.stocks;
  return props.stocks.filter((s) => s.productId?.name.toLowerCase().includes(q));
});
</script>

<template>
  <div class="space-y-4">
    <!-- Qidiruv -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Mahsulot nomi bo'yicha qidirish"
        class="w-full sm:w-72"
      />
      <p class="text-sm text-muted">{{ filteredStocks.length }} ta mahsulot</p>
    </div>

    <!-- Bo'sh holat -->
    <div
      v-if="!stocks.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-package-open" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Omborda mahsulot yo'q</p>
      <p class="mt-1 text-sm text-muted">Mahsulot kirim qilinganda shu yerda ko'rinadi</p>
    </div>

    <!-- Qidiruv natijasi bo'sh -->
    <div
      v-else-if="!filteredStocks.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-12 text-center"
    >
      <UIcon name="i-lucide-search-x" class="size-6 text-dimmed" />
      <p class="mt-3 font-medium text-highlighted">Hech narsa topilmadi</p>
    </div>

    <!-- Jadval -->
    <div
      v-else
      class="overflow-x-auto rounded-2xl border border-default bg-default shadow-xs"
    >
      <table class="w-full text-sm">
        <thead>
          <tr
            class="border-b border-default bg-elevated/40 text-left text-xs font-medium uppercase tracking-wide text-muted"
          >
            <th class="px-4 py-3">Mahsulot</th>
            <th class="px-4 py-3 text-right">Qoldiq</th>
            <th class="px-4 py-3 text-right">O'rtacha narx</th>
            <th class="px-4 py-3 text-right">Qiymati</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="s in filteredStocks"
            :key="s._id"
            class="transition-colors hover:bg-elevated/40"
          >
            <!-- Mahsulot -->
            <td class="px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex size-9 shrink-0 items-center justify-center rounded-lg"
                  :class="
                    s.productId?.type === 'inventory'
                      ? 'bg-amber-500/10 text-amber-500'
                      : 'bg-sky-500/10 text-sky-500'
                  "
                >
                  <UIcon
                    :name="s.productId?.type === 'inventory' ? 'i-lucide-wrench' : 'i-lucide-droplet'"
                    class="size-4"
                  />
                </div>
                <span class="font-medium text-highlighted">
                  {{ s.productId?.name || "Mahsulot topilmadi" }}
                </span>
              </div>
            </td>

            <!-- Qoldiq -->
            <td class="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">
              <span class="font-semibold text-highlighted">{{ formatNumber(s.amount) }}</span>
              <span class="ml-1 text-xs text-muted">{{ s.productId?.unit }}</span>
            </td>

            <!-- O'rtacha narx -->
            <td class="whitespace-nowrap px-4 py-3.5 text-right text-muted tabular-nums">
              {{ formatMoney(s.avgPrice) }}
            </td>

            <!-- Qiymati -->
            <td class="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-highlighted tabular-nums">
              {{ formatMoney(s.totalSum) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>