<script lang="ts" setup>
import { formatDate, formatMoney, formatNumber } from "~/utils/format";
import { skladTypeMeta } from "~/utils/skladLabels";
import { useSkladTransactionStore } from "~/stores/sklad/sklad.transaction";
import { useSkladHouseStore } from "~/stores/sklad/sklad.house";
import type { SkladTransaction } from "~/types/store/sklad.type";

const transactionStore = useSkladTransactionStore();
const houseStore = useSkladHouseStore();
const authStore = useAuthStore();

const canReverse = computed(() =>
  authStore.hasRole("admin", "director", "moliyachi", "bugalter"),
);

// ---------- Filtrlar ----------
const typeFilter = ref("all");
const houseFilter = ref("all");

const typeOptions = [
  { label: "Barcha harakatlar", value: "all" },
  ...(Object.keys(skladTypeMeta) as (keyof typeof skladTypeMeta)[]).map(
    (t) => ({
      label: skladTypeMeta[t].label,
      value: t,
    }),
  ),
];

const houseOptions = computed(() => [
  { label: "Barcha omborlar", value: "all" },
  ...houseStore.houses.map((h) => ({ label: h.name, value: h._id })),
]);

const loading = ref(true);
const load = async () => {
  loading.value = true;
  try {
    await transactionStore.getTransactions({
      type: typeFilter.value === "all" ? undefined : typeFilter.value,
      skladHouseId: houseFilter.value === "all" ? undefined : houseFilter.value,
    });
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await Promise.all([
    load(),
    houseStore.houses.length ? null : houseStore.getHouses(),
  ]);
});
watch([typeFilter, houseFilter], load);

// ---------- Storno ----------
const reverseOpen = ref(false);
const selected = ref<SkladTransaction | null>(null);
const openReverse = (t: SkladTransaction) => {
  selected.value = t;
  reverseOpen.value = true;
};

// Kimga yoki kimdan: turga qarab
const detail = (t: SkladTransaction) => {
  if (t.firmId) return t.firmId.firmName;
  if (t.employeeId)
    return `${t.employeeId.fName} ${t.employeeId.lName?.[0] ?? ""}.`;
  return "";
};

// Storno yozuvi uchun: qaysi turdagi harakat bekor qilindi
const typeOf = (t: SkladTransaction) => t.type;
</script>

<template>
  <div class="space-y-4">
    <!-- Filtrlar -->
    <div class="flex flex-wrap items-center gap-3">
      <USelect
        v-model="typeFilter"
        :items="typeOptions"
        class="w-full sm:w-52"
      />
      <USelect
        v-model="houseFilter"
        :items="houseOptions"
        class="w-full sm:w-52"
      />
      <p v-if="!loading" class="ml-auto text-sm text-muted">
        {{ transactionStore.transactions.length }} ta harakat
      </p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 5" :key="i" class="h-16 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!transactionStore.transactions.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div
        class="flex size-12 items-center justify-center rounded-xl bg-elevated"
      >
        <UIcon name="i-lucide-arrow-left-right" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Harakat yo'q</p>
      <p class="mt-1 text-sm text-muted">
        Mahsulot kirim qilinganda shu yerda ko'rinadi
      </p>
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
            <th class="px-4 py-3">Sana</th>
            <th class="px-4 py-3">Harakat</th>
            <th class="px-4 py-3">Mahsulot</th>
            <th class="px-4 py-3 text-right">Miqdor</th>
            <th class="px-4 py-3 text-right">Summa</th>
            <th class="px-4 py-3">Tafsilot</th>
            <th class="px-4 py-3"></th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="t in transactionStore.transactions"
            :key="t._id"
            class="transition-colors hover:bg-elevated/40"
            :class="{ 'opacity-50': t.reversedBy }"
          >
            <!-- Sana -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <p class="text-highlighted">{{ formatDate(t.date) }}</p>
              <p class="text-xs capitalize text-muted">
                {{ t.userId?.fName }} {{ t.userId?.lName?.[0] }}.
              </p>
            </td>

            <!-- Harakat turi -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <UBadge
                :label="skladTypeMeta[typeOf(t)].label"
                :color="skladTypeMeta[typeOf(t)].color"
                :icon="skladTypeMeta[typeOf(t)].icon"
                variant="subtle"
              />
              <p
                v-if="t.type === 'reversal' && t.reversedType"
                class="mt-1 text-[11px] text-muted"
              >
                {{ skladTypeMeta[t.reversedType].label }} bekor qilindi
              </p>
              <p v-if="t.reversedBy" class="mt-1 text-[11px] text-error">
                Bekor qilingan
              </p>
            </td>

            <!-- Mahsulot -->
            <td class="px-4 py-3.5">
              <p
                class="font-medium text-highlighted"
                :class="{ 'line-through': t.reversedBy }"
              >
                {{ t.skladProductId?.name || "—" }}
              </p>
              <p class="text-xs text-muted">{{ t.skladHouseId?.name }}</p>
            </td>

            <!-- Miqdor -->
            <td class="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">
              <span class="font-semibold text-highlighted">{{
                formatNumber(t.amount)
              }}</span>
              <span class="ml-1 text-xs text-muted">{{
                t.skladProductId?.unit
              }}</span>
            </td>

            <!-- Summa -->
            <td class="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">
              <p class="font-semibold text-highlighted">
                {{ formatMoney(t.totalSum) }}
              </p>
              <p class="text-xs text-muted">
                {{ formatMoney(t.price) }} / {{ t.skladProductId?.unit }}
              </p>
            </td>

            <!-- Tafsilot -->
            <td class="max-w-64 px-4 py-3.5">
              <p
                v-if="detail(t)"
                class="truncate text-sm capitalize text-default"
              >
                {{ detail(t) }}
              </p>
              <p
                v-if="t.categoryId"
                class="truncate text-xs text-muted capitalize"
              >
                {{ t.categoryId.categoryName }}
                <span v-if="t.subCategoryId">
                  · {{ t.subCategoryId.name }}</span
                >
              </p>
              <p
                v-if="t.reason"
                class="truncate text-xs text-muted"
                :title="t.reason"
              >
                Sabab: {{ t.reason }}
              </p>
              <p
                v-else-if="t.comment"
                class="truncate text-xs text-dimmed"
                :title="t.comment"
              >
                {{ t.comment }}
              </p>
            </td>

            <!-- Amal -->
            <td class="px-4 py-3.5 text-right">
              <UButton
                v-if="canReverse && t.type !== 'reversal' && !t.reversedBy"
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                size="sm"
                aria-label="Bekor qilish"
                @click="openReverse(t)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <SkladModalTransactionReverse
      v-model:open="reverseOpen"
      :transaction="selected"
    />
  </div>
</template>
