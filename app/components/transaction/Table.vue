<script lang="ts" setup>
import { formatDate, formatMoney } from "~/utils/format";
import { cashFlowMeta } from "~/utils/transactionLabels";
import { useTransactionStore } from "~/stores/transaction";
import { useWalletStore } from "~/stores/kassa/wallet";

const transactionStore = useTransactionStore();
const walletStore = useWalletStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await Promise.all([
      transactionStore.getTransactions(),
      walletStore.wallets.length ? null : walletStore.getWallets(),
    ]);
  } finally {
    loading.value = false;
  }
});

// ---------- Filtrlar ----------
const directionFilter = ref("all");
const walletFilter = ref("all");
const cashFlowFilter = ref("all");

const directionOptions = [
  { label: "Kirim va chiqim", value: "all" },
  { label: "Kirim", value: "in" },
  { label: "Chiqim", value: "out" },
];
const walletOptions = computed(() => [
  { label: "Barcha hamyonlar", value: "all" },
  ...walletStore.wallets.map((w: any) => ({
    label: w.walletName,
    value: w._id,
  })),
]);
const cashFlowOptions = [
  { label: "Barcha turlar", value: "all" },
  ...Object.entries(cashFlowMeta).map(([value, m]) => ({
    label: m.label,
    value,
  })),
];

const filtered = computed(() =>
  transactionStore.transactions.filter((t) => {
    if (
      directionFilter.value !== "all" &&
      t.direction !== directionFilter.value
    )
      return false;
    if (walletFilter.value !== "all" && t.walletId?._id !== walletFilter.value)
      return false;
    if (cashFlowFilter.value !== "all" && t.cashFlow !== cashFlowFilter.value)
      return false;
    return true;
  }),
);

// ---------- Jami (filtrlangan bo'yicha) ----------
const totals = computed(() =>
  filtered.value.reduce(
    (acc, t) => {
      if (t.direction === "in") acc.in += t.amount;
      else acc.out += t.amount + (t.commission || 0);
      return acc;
    },
    { in: 0, out: 0 },
  ),
);
</script>

<template>
  <div class="space-y-4">
    <!-- Jami -->
    <div class="grid gap-3 sm:grid-cols-3">
      <div class="rounded-2xl border border-default bg-default p-4">
        <p class="flex items-center gap-1.5 text-xs text-muted">
          <UIcon name="i-lucide-arrow-down-left" class="size-4 text-success" />
          Kirim
        </p>
        <p class="mt-1 text-xl font-bold text-success tabular-nums">
          {{ formatMoney(totals.in) }}
        </p>
      </div>
      <div class="rounded-2xl border border-default bg-default p-4">
        <p class="flex items-center gap-1.5 text-xs text-muted">
          <UIcon name="i-lucide-arrow-up-right" class="size-4 text-error" />
          Chiqim
        </p>
        <p class="mt-1 text-xl font-bold text-error tabular-nums">
          {{ formatMoney(totals.out) }}
        </p>
      </div>
      <div class="rounded-2xl border border-default bg-default p-4">
        <p class="text-xs text-muted">Sof oqim</p>
        <p
          class="mt-1 text-xl font-bold tabular-nums"
          :class="
            totals.in - totals.out < 0 ? 'text-error' : 'text-highlighted'
          "
        >
          {{ formatMoney(totals.in - totals.out) }}
        </p>
      </div>
    </div>

    <!-- Filtrlar -->
    <div class="flex flex-wrap items-center gap-3">
      <USelect
        v-model="directionFilter"
        :items="directionOptions"
        class="w-full sm:w-44"
      />
      <USelect
        v-model="walletFilter"
        :items="walletOptions"
        class="w-full sm:w-48"
      />
      <USelect
        v-model="cashFlowFilter"
        :items="cashFlowOptions"
        class="w-full sm:w-44"
      />
      <p v-if="!loading" class="ml-auto text-sm text-muted">
        {{ filtered.length }} ta tranzaksiya
      </p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 5" :key="i" class="h-16 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!filtered.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div
        class="flex size-12 items-center justify-center rounded-xl bg-elevated"
      >
        <UIcon name="i-lucide-arrow-left-right" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">
        {{
          transactionStore.transactions.length
            ? "Hech narsa topilmadi"
            : "Hali tranzaksiya yo'q"
        }}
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
            <th class="px-4 py-3">Kategoriya</th>
            <th class="px-4 py-3">Hamyon</th>
            <th class="px-4 py-3">Kimga / kimdan</th>
            <th class="px-4 py-3">Turi</th>
            <th class="px-4 py-3 text-right">Summa</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="t in filtered"
            :key="t._id"
            class="transition-colors hover:bg-elevated/40"
          >
            <!-- Sana va yo'nalish -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex size-8 shrink-0 items-center justify-center rounded-lg"
                  :class="
                    t.direction === 'in'
                      ? 'bg-success/10 text-success'
                      : 'bg-error/10 text-error'
                  "
                >
                  <UIcon
                    :name="
                      t.direction === 'in'
                        ? 'i-lucide-arrow-down-left'
                        : 'i-lucide-arrow-up-right'
                    "
                    class="size-4"
                  />
                </div>
                <div>
                  <p class="text-highlighted">{{ formatDate(t.date) }}</p>
                  <p class="text-xs capitalize text-muted">
                    {{ t.userId?.fName }} {{ t.userId?.lName?.[0] }}.
                  </p>
                </div>
              </div>
            </td>

            <!-- Kategoriya -->
            <td class="max-w-56 px-4 py-3.5">
              <p class="truncate font-medium capitalize text-highlighted">
                {{ t.categoryId?.categoryName || "—" }}
              </p>
              <p
                v-if="t.subCategoryId"
                class="truncate text-xs capitalize text-muted"
              >
                {{ t.subCategoryId.name }}
              </p>
              <p
                v-if="t.comment"
                class="truncate text-xs text-dimmed"
                :title="t.comment"
              >
                {{ t.comment }}
              </p>
            </td>

            <!-- Hamyon -->
            <td class="whitespace-nowrap px-4 py-3.5 capitalize text-default">
              {{ t.walletId?.walletName || "—" }}
            </td>

            <!-- Firma -->
            <td class="max-w-48 px-4 py-3.5">
              <p v-if="t.firmId" class="truncate text-default">
                {{ t.firmId.firmName }}
              </p>
              <span v-else class="text-dimmed">—</span>
            </td>

            <!-- Pul oqimi turi -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <UBadge
                :label="cashFlowMeta[t.cashFlow]?.label"
                color="neutral"
                variant="subtle"
              />
            </td>

            <!-- Summa -->
            <td class="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">
              <p
                class="font-semibold"
                :class="t.direction === 'in' ? 'text-success' : 'text-error'"
              >
                {{ t.direction === "in" ? "+" : "−"
                }}{{ formatMoney(t.amount) }}
              </p>
              <p v-if="t.commission" class="text-xs text-muted">
                + {{ formatMoney(t.commission) }} komissiya
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
