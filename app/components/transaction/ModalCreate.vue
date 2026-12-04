<script setup lang="ts">
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { formatMoney } from "~/utils/format";
import { cashFlowMeta } from "~/utils/transactionLabels";
import { useTransactionStore } from "~/stores/transaction";
import { useWalletStore } from "~/stores/kassa/wallet";
import { useCategoryStore } from "~/stores/category";
import { useFirmStore } from "~/stores/sale/firm";
import type { CashFlow, TransactionDirection } from "~/types/store/transaction.type";

const toast = useToast();
const transactionStore = useTransactionStore();
const walletStore = useWalletStore();
const categoryStore = useCategoryStore();
const firmStore = useFirmStore();

const open = ref(false);
const isLoading = ref(false);
const MIN_AMOUNT = 1000;

// ---------- Sana ----------
const tz = getLocalTimeZone();
const maxDate = today(tz);
const date = shallowRef<CalendarDate>(today(tz));
const months = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];
const dateLabel = computed(() => `${date.value.day}-${months[date.value.month - 1]}, ${date.value.year}`);

// ---------- Forma ----------
const form = reactive({
  direction: "out" as TransactionDirection,
  cashFlow: "operating" as CashFlow,
  amount: null as number | null,
  commission: null as number | null,
  walletId: undefined as string | undefined,
  categoryId: undefined as string | undefined,
  subCategoryId: undefined as string | undefined,
  firmId: undefined as string | undefined,
  comment: "",
});

const isOut = computed(() => form.direction === "out");

// ---------- Ro'yxatlar ----------
const walletItems = computed(() =>
  walletStore.wallets.map((w: any) => ({
    label: w.walletName,
    value: w._id,
    description: formatMoney(Number(w.balance) || 0),
  })),
);
const selectedWallet = computed(() =>
  walletStore.wallets.find((w: any) => w._id === form.walletId),
);

const categoryItems = computed(() =>
  categoryStore.categories.map((c: any) => ({ label: c.categoryName, value: c._id })),
);
const selectedCategory = computed(() =>
  categoryStore.categories.find((c: any) => c._id === form.categoryId),
);
const needsSub = computed(() => selectedCategory.value?.status === 1);
const subCategoryItems = computed(() =>
  (selectedCategory.value?.subCategories || []).map((s: any) => ({ label: s.name, value: s._id })),
);

const firmItems = computed(() =>
  firmStore.firms.map((f: any) => ({ label: f.firmName, value: f._id, description: f.inn || undefined })),
);

const cashFlowItems = (Object.keys(cashFlowMeta) as CashFlow[]).map((k) => ({
  label: cashFlowMeta[k].label,
  value: k,
  description: cashFlowMeta[k].hint,
}));

// ---------- Hisob-kitob ----------
const total = computed(() => (form.amount || 0) + (isOut.value ? form.commission || 0 : 0));
const balance = computed(() => Number(selectedWallet.value?.balance) || 0);
const notEnough = computed(() => isOut.value && !!selectedWallet.value && total.value > balance.value);

// ---------- O'zgarishlar ----------
watch(
  () => form.direction,
  (v) => {
    if (v === "in") form.commission = null; // komissiya faqat chiqimda
  },
);
watch(
  () => form.categoryId,
  () => {
    form.subCategoryId = undefined;
  },
);

// Modal ochilganda kerakli ro'yxatlar (hali yuklanmagan bo'lsa)
watch(open, async (v) => {
  if (!v) return;
  const tasks: Promise<unknown>[] = [];
  if (!walletStore.wallets.length) tasks.push(walletStore.getWallets());
  if (!categoryStore.categories.length) tasks.push(categoryStore.getAllCategories());
  if (!firmStore.firms.length) tasks.push(firmStore.getFirms());
  await Promise.all(tasks);
});

const resetForm = () => {
  date.value = today(tz);
  Object.assign(form, {
    direction: "out",
    cashFlow: "operating",
    amount: null,
    commission: null,
    walletId: undefined,
    categoryId: undefined,
    subCategoryId: undefined,
    firmId: undefined,
    comment: "",
  });
};

const showError = (description: string) =>
  toast.add({ title: "Tekshiring", description, color: "error", icon: "clarity:error-solid" });

const submit = async () => {
  // 1. Majburiy maydonlar
  if (!form.amount || form.amount < MIN_AMOUNT) {
    return showError(`${formatMoney(MIN_AMOUNT)} yoki undan katta summa kiriting`);
  }
  if (isOut.value && (form.commission || 0) < 0) return showError("Komissiya noto'g'ri");
  if (!form.walletId) return showError("Hamyonni tanlang");
  if (!form.categoryId) return showError("Kategoriyani tanlang");
  if (needsSub.value && !form.subCategoryId) return showError("Subkategoriyani tanlang");

  // 2. Chiqimda hamyonda pul yetarlimi (server ham tekshiradi)
  if (notEnough.value) {
    return showError(`Hamyonda ${formatMoney(balance.value)} bor, ${formatMoney(total.value)} kerak`);
  }

  // 3. Backendga ketadigan ma'lumot
  const payload = {
    date: date.value.toDate("UTC").toISOString(),
    direction: form.direction,
    cashFlow: form.cashFlow,
    amount: form.amount,
    commission: isOut.value ? form.commission || 0 : undefined,
    walletId: form.walletId,
    categoryId: form.categoryId,
    subCategoryId: needsSub.value ? form.subCategoryId : undefined,
    firmId: form.firmId || undefined,
    comment: form.comment.trim() || undefined,
  };

  isLoading.value = true;
  const ok = await transactionStore.createTransaction(payload);
  isLoading.value = false;

  if (ok) {
    open.value = false;
    resetForm();
    // Hamyon balansi serverda o'zgardi: qayta yuklaymiz
    walletStore.getWallets();
  }
};
</script>

<template>
  <UModal
    v-model:open="open"
    title="Yangi tranzaksiya"
    description="Hamyondan chiqim yoki hamyonga kirim"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Tranzaksiya qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form id="transaction-form" class="space-y-4" @submit.prevent="submit">
        <!-- Kirim / chiqim -->
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition"
            :class="
              form.direction === 'out'
                ? 'border-error bg-error/10 text-error'
                : 'border-default text-muted hover:bg-elevated'
            "
            @click="form.direction = 'out'"
          >
            <UIcon name="i-lucide-arrow-up-right" class="size-4" />
            Chiqim
          </button>
          <button
            type="button"
            class="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition"
            :class="
              form.direction === 'in'
                ? 'border-success bg-success/10 text-success'
                : 'border-default text-muted hover:bg-elevated'
            "
            @click="form.direction = 'in'"
          >
            <UIcon name="i-lucide-arrow-down-left" class="size-4" />
            Kirim
          </button>
        </div>

        <!-- Sana va pul oqimi turi -->
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Sana" required>
            <UPopover>
              <UButton color="neutral" variant="outline" icon="i-lucide-calendar" class="w-full justify-start">
                {{ dateLabel }}
              </UButton>
              <template #content>
                <UCalendar v-model="date" :max-value="maxDate" :week-starts-on="1" prevent-deselect class="p-2" />
              </template>
            </UPopover>
          </UFormField>

          <UFormField label="Pul oqimi turi" required>
            <USelectMenu
              v-model="form.cashFlow"
              :items="cashFlowItems"
              value-key="value"
              :search-input="false"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Hamyon -->
        <UFormField :label="isOut ? 'Qaysi hamyondan' : 'Qaysi hamyonga'" required>
          <USelectMenu
            v-model="form.walletId"
            :items="walletItems"
            value-key="value"
            placeholder="Hamyonni tanlang"
            class="w-full"
          />
        </UFormField>

        <!-- Summa va komissiya -->
        <div class="grid gap-3" :class="isOut ? 'grid-cols-2' : 'grid-cols-1'">
          <UFormField label="Summa" required>
            <UInput
              v-model.number="form.amount"
              type="number"
              :min="MIN_AMOUNT"
              placeholder="0"
              class="w-full"
            />
          </UFormField>
          <UFormField v-if="isOut" label="Komissiya" hint="Ixtiyoriy">
            <UInput v-model.number="form.commission" type="number" min="0" placeholder="0" class="w-full" />
          </UFormField>
        </div>

        <!-- Hamyondan yechiladigan jami (chiqimda) -->
        <div
          v-if="isOut && selectedWallet"
          class="space-y-1 rounded-xl border p-3 text-sm"
          :class="notEnough ? 'border-error/40 bg-error/5' : 'border-default bg-elevated/50'"
        >
          <div class="flex justify-between">
            <span class="text-muted">Hamyonda</span>
            <span class="tabular-nums">{{ formatMoney(balance) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted">Yechiladi</span>
            <span class="font-semibold tabular-nums" :class="notEnough ? 'text-error' : 'text-highlighted'">
              {{ formatMoney(total) }}
            </span>
          </div>
          <p v-if="notEnough" class="pt-1 text-xs text-error">Hamyonda pul yetarli emas</p>
        </div>

        <!-- Kategoriya -->
        <div class="grid gap-3" :class="needsSub ? 'grid-cols-2' : 'grid-cols-1'">
          <UFormField label="Kategoriya" required>
            <USelectMenu
              v-model="form.categoryId"
              :items="categoryItems"
              value-key="value"
              placeholder="Tanlang"
              class="w-full"
            />
          </UFormField>
          <UFormField v-if="needsSub" label="Subkategoriya" required>
            <USelectMenu
              v-model="form.subCategoryId"
              :items="subCategoryItems"
              value-key="value"
              :placeholder="subCategoryItems.length ? 'Tanlang' : 'Subkategoriya yo\'q'"
              :disabled="!subCategoryItems.length"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Firma -->
        <UFormField :label="isOut ? 'Kimga' : 'Kimdan'" hint="Ixtiyoriy">
          <div class="flex gap-2">
            <USelectMenu
              v-model="form.firmId"
              :items="firmItems"
              value-key="value"
              :filter-fields="['label', 'description']"
              placeholder="Firmani tanlang"
              class="flex-1"
            />
            <UButton
              v-if="form.firmId"
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              aria-label="Firmani olib tashlash"
              @click="form.firmId = undefined"
            />
          </div>
        </UFormField>

        <!-- Izoh -->
        <UFormField label="Izoh" hint="Ixtiyoriy">
          <UTextarea v-model="form.comment" :rows="2" class="w-full" />
        </UFormField>
      </form>
    </template>

    <template #footer="{ close }">
      <UButton label="Bekor qilish" color="neutral" variant="outline" :disabled="isLoading" @click="close" />
      <UButton
        type="submit"
        form="transaction-form"
        :label="isOut ? 'Chiqim qilish' : 'Kirim qilish'"
        :color="isOut ? 'error' : 'success'"
        :loading="isLoading"
        :disabled="notEnough"
      />
    </template>
  </UModal>
</template>