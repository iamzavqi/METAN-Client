<script setup lang="ts">
import { ref, onMounted } from "vue";
import { formatDate, formatMoney } from "~/utils/format";
import { useBankStore } from "~/stores/bank/bank";

useHead({ title: "Bank" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});

const bankStore = useBankStore();
const toast = useToast();

// 20208000900123456789 → 2020 8000 9001 2345 6789
const groupAccount = (n?: string) =>
  n ? n.replace(/(\d{4})(?=\d)/g, "$1 ") : "";

// Guruhlangan raqamni ikkiga bo'ladi: oxirgi 4 raqam alohida ajratib ko'rsatiladi
const accountHead = (n?: string) => {
  const g = groupAccount(n);
  const i = g.lastIndexOf(" ");
  return i === -1 ? "" : g.slice(0, i);
};
const accountTail = (n?: string) => {
  const g = groupAccount(n);
  const i = g.lastIndexOf(" ");
  return i === -1 ? g : g.slice(i + 1);
};

const copyAccount = async (n?: string) => {
  if (!n) return;
  try {
    await navigator.clipboard.writeText(n);
    toast.add({
      title: "Nusxa olindi",
      description: groupAccount(n),
      icon: "i-lucide-copy-check",
    });
  } catch {
    toast.add({
      title: "Nusxa olib bo'lmadi",
      color: "error",
      icon: "clarity:error-solid",
    });
  }
};

const loading = ref(true);
onMounted(async () => {
  try {
    await bankStore.getTransactions();
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Bank vipiska</h1>
        <p class="text-sm text-muted">Yuklangan bank operatsiyalari</p>
      </div>
      <BankUploadModal />
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 5" :key="i" class="h-20 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!bankStore.transactions.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div
        class="flex size-12 items-center justify-center rounded-xl bg-elevated"
      >
        <UIcon name="i-lucide-landmark" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Hali operatsiya yo'q</p>
      <p class="mt-1 text-sm text-muted">Bank vipiskasini yuklang</p>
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
            <th class="px-4 py-3">Kontragent</th>
            <th class="px-4 py-3">Bizning hisob</th>
            <th class="px-4 py-3">To'lov maqsadi</th>
            <th class="px-4 py-3 text-right">Summa</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="t in bankStore.transactions"
            :key="t._id"
            class="group transition-colors hover:bg-elevated/40"
          >
            <!-- Sana va yo'nalish -->
            <td class="whitespace-nowrap px-4 py-4">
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
                  <p class="text-xs text-muted">
                    {{ t.direction === "in" ? "Kirim" : "Chiqim" }}
                  </p>
                </div>
              </div>
            </td>

            <!-- Kontragent: nom, INN, kontragent hisob raqami -->
            <td class="px-4 py-4">
              <p class="max-w-64 truncate font-medium text-highlighted">
                {{ t.counterpartyName || "—" }}
              </p>
              <p v-if="t.counterpartyInn" class="mt-0.5 font-mono text-xs text-muted">
                INN {{ t.counterpartyInn }}
              </p>
              <p
                v-if="t.counterpartyAccount"
                class="mt-0.5 flex items-center gap-1.5 whitespace-nowrap font-mono text-xs tabular-nums text-muted"
              >
                <UIcon name="i-lucide-credit-card" class="size-3 text-dimmed" />
                {{ groupAccount(t.counterpartyAccount) }}
              </p>
            </td>

            <!-- Bizning hisob raqami -->
            <td class="px-4 py-4">
              <div v-if="t.account" class="flex items-center gap-1.5">
                <div
                  class="flex items-center gap-2 rounded-lg bg-primary/10 px-2.5 py-1.5 ring-1 ring-inset ring-primary/20"
                >
                  <UIcon name="i-lucide-landmark" class="size-3.5 shrink-0 text-primary" />
                  <span
                    class="whitespace-nowrap font-mono text-xs tracking-wide tabular-nums text-primary"
                  >
                    <span class="opacity-70">{{ accountHead(t.account) }}</span>
                    <span class="ml-1 font-semibold">{{ accountTail(t.account) }}</span>
                  </span>
                </div>
                <button
                  type="button"
                  class="flex size-7 items-center justify-center rounded-md text-dimmed opacity-0 transition hover:bg-elevated hover:text-highlighted group-hover:opacity-100 focus-visible:opacity-100"
                  aria-label="Hisob raqamidan nusxa olish"
                  @click="copyAccount(t.account)"
                >
                  <UIcon name="i-lucide-copy" class="size-3.5" />
                </button>
              </div>
              <span v-else class="text-xs text-dimmed">—</span>
            </td>

            <!-- To'lov maqsadi: qisqa, bosilsa popoverda to'liq -->
            <td class="px-4 py-4">
              <UPopover v-if="t.purpose" :content="{ align: 'start' }">
                <button
                  type="button"
                  class="group/purpose flex w-48 items-center gap-1.5 rounded-md text-left text-xs text-muted hover:text-highlighted"
                >
                  <span class="truncate">{{ t.purpose }}</span>
                  <UIcon
                    name="i-lucide-chevron-down"
                    class="size-3.5 shrink-0 text-dimmed group-hover/purpose:text-highlighted"
                  />
                </button>

                <template #content>
                  <div class="w-80 space-y-3 p-4">
                    <div class="flex items-center gap-2">
                      <UIcon
                        name="i-lucide-file-text"
                        class="size-4 text-primary"
                      />
                      <p class="text-sm font-semibold text-highlighted">
                        To'lov maqsadi
                      </p>
                    </div>

                    <p class="text-sm leading-relaxed text-default">
                      {{ t.purpose }}
                    </p>

                    <div
                      v-if="t.purposeCode || t.docNumber"
                      class="flex flex-wrap gap-x-4 gap-y-1 border-t border-default pt-3 text-xs text-muted"
                    >
                      <span v-if="t.purposeCode">
                        Kod:
                        <span class="font-mono text-highlighted">{{
                          t.purposeCode
                        }}</span>
                      </span>
                      <span v-if="t.docNumber">
                        Hujjat №:
                        <span class="font-mono text-highlighted">{{
                          t.docNumber
                        }}</span>
                      </span>
                    </div>
                  </div>
                </template>
              </UPopover>

              <span v-else class="text-xs text-dimmed">—</span>
            </td>

            <!-- Summa -->
            <td
              class="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums"
              :class="t.direction === 'in' ? 'text-success' : 'text-error'"
            >
              {{ t.direction === "in" ? "+" : "−"
              }}{{
                formatMoney((t.direction === "in" ? t.credit : t.debit) / 100)
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>