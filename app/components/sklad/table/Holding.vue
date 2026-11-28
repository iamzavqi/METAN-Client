<script lang="ts" setup>
import { formatMoney, formatNumber } from "~/utils/format";
import { useSkladHoldingStore } from "~/stores/sklad/sklad.holding";
import type { SkladHolding } from "~/types/store/sklad.type";

const holdingStore = useSkladHoldingStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await holdingStore.getHoldings();
  } finally {
    loading.value = false;
  }
});

// ---------- Xodimlar bo'yicha guruhlash ----------
type EmployeeGroup = {
  employeeId: string;
  fName: string;
  lName: string;
  role?: string;
  items: SkladHolding[];
  totalSum: number;
};

const groups = computed<EmployeeGroup[]>(() => {
  const map = new Map<string, EmployeeGroup>();

  for (const h of holdingStore.holdings) {
    if (!h.employeeId) continue;
    const id = h.employeeId._id;

    if (!map.has(id)) {
      map.set(id, {
        employeeId: id,
        fName: h.employeeId.fName,
        lName: h.employeeId.lName,
        role: h.employeeId.role,
        items: [],
        totalSum: 0,
      });
    }

    const group = map.get(id)!;
    group.items.push(h);
    group.totalSum += h.totalSum;
  }

  // Ko'p inventar ushlab turgan xodim tepada
  return [...map.values()].sort((a, b) => b.totalSum - a.totalSum);
});

// ---------- Qidiruv: xodim yoki inventar nomi bo'yicha ----------
const search = ref("");

const filteredGroups = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return groups.value;

  return groups.value
    .map((g) => {
      const employeeMatch = `${g.fName} ${g.lName}`.toLowerCase().includes(q);
      // Xodim nomi mos kelsa, uning hamma inventari; aks holda faqat mos keladigan inventarlar
      const items = employeeMatch
        ? g.items
        : g.items.filter((i) => i.productId?.name.toLowerCase().includes(q));
      return { ...g, items, totalSum: items.reduce((s, i) => s + i.totalSum, 0) };
    })
    .filter((g) => g.items.length);
});

const totalValue = computed(() => groups.value.reduce((sum, g) => sum + g.totalSum, 0));
</script>

<template>
  <div class="space-y-4">
    <!-- Yuklanmoqda -->
    <div v-if="loading" class="grid gap-4 lg:grid-cols-2">
      <USkeleton v-for="i in 4" :key="i" class="h-44 w-full rounded-2xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!groups.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-user-check" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Xodimlarda inventar yo'q</p>
      <p class="mt-1 text-sm text-muted">
        Inventar xodimga berilganda shu yerda ko'rinadi
      </p>
    </div>

    <template v-else>
      <!-- Jami va qidiruv -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Xodim yoki inventar nomi"
          class="w-full sm:w-72"
        />
        <div class="text-right">
          <p class="text-xs text-muted">Xodimlardagi inventar qiymati</p>
          <p class="text-lg font-bold text-highlighted tabular-nums">
            {{ formatMoney(totalValue) }}
          </p>
        </div>
      </div>

      <!-- Qidiruv natijasi bo'sh -->
      <div
        v-if="!filteredGroups.length"
        class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-12 text-center"
      >
        <UIcon name="i-lucide-search-x" class="size-6 text-dimmed" />
        <p class="mt-3 font-medium text-highlighted">Hech narsa topilmadi</p>
      </div>

      <!-- Xodimlar kartochkalari -->
      <div v-else class="grid gap-4 lg:grid-cols-2">
        <div
          v-for="g in filteredGroups"
          :key="g.employeeId"
          class="overflow-hidden rounded-2xl border border-default bg-default shadow-xs"
        >
          <!-- Xodim -->
          <div class="flex items-center justify-between gap-3 border-b border-default px-4 py-3">
            <div class="flex min-w-0 items-center gap-3">
              <div
                class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold uppercase text-primary"
              >
                {{ g.fName?.[0] }}{{ g.lName?.[0] }}
              </div>
              <div class="min-w-0">
                <p class="truncate font-semibold capitalize text-highlighted">
                  {{ g.fName }} {{ g.lName }}
                </p>
                <p class="text-xs text-muted">
                  {{ g.role || "xodim" }} · {{ g.items.length }} xil inventar
                </p>
              </div>
            </div>
            <div class="shrink-0 text-right">
              <p class="text-[11px] text-muted">Qiymati</p>
              <p class="font-semibold text-highlighted tabular-nums">
                {{ formatMoney(g.totalSum) }}
              </p>
            </div>
          </div>

          <!-- Inventarlar -->
          <ul class="divide-y divide-default">
            <li
              v-for="item in g.items"
              :key="item._id"
              class="flex items-center justify-between gap-3 px-4 py-2.5"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <UIcon name="i-lucide-wrench" class="size-4 shrink-0 text-amber-500" />
                <span class="truncate text-sm text-default">
                  {{ item.productId?.name || "Mahsulot topilmadi" }}
                </span>
              </div>
              <div class="shrink-0 text-right tabular-nums">
                <span class="text-sm font-semibold text-highlighted">
                  {{ formatNumber(item.amount) }}
                </span>
                <span class="ml-1 text-xs text-muted">{{ item.productId?.unit }}</span>
                <p class="text-[11px] text-dimmed">{{ formatMoney(item.totalSum) }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>