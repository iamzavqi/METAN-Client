<script setup lang="ts">
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { formatMoney, formatNumber } from "~/utils/format";
import { skladTypeMeta } from "~/utils/skladLabels";
import { useSkladTransactionStore } from "~/stores/sklad/sklad.transaction";
import { useSkladProductStore } from "~/stores/sklad/sklad.product";
import { useSkladHouseStore } from "~/stores/sklad/sklad.house";
import { useFirmStore } from "~/stores/sale/firm";
import { useCategoryStore } from "~/stores/category";
import { useAuthStore } from "~/stores/auth";
import type { SkladCreateType } from "~/types/store/sklad.type";

const toast = useToast();
const transactionStore = useSkladTransactionStore();
const productStore = useSkladProductStore();
const houseStore = useSkladHouseStore();
const firmStore = useFirmStore();
const categoryStore = useCategoryStore();
const authStore = useAuthStore();

const open = ref(false);
const isLoading = ref(false);

// ---------- Harakat turlari ----------
const typeOptions: { value: SkladCreateType; hint: string }[] = [
  { value: "in", hint: "Firmadan sotib olindi" },
  { value: "out", hint: "Material ishlatildi" },
  { value: "issue", hint: "Inventar xodimga" },
  { value: "return", hint: "Inventar omborga" },
  { value: "writeoff", hint: "Sindi yoki yo'qoldi" },
];

// ---------- Sana ----------
const tz = getLocalTimeZone();
const maxDate = today(tz);
const date = shallowRef<CalendarDate>(today(tz));
const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];
const dateLabel = computed(
  () => `${date.value.day}-${months[date.value.month - 1]}, ${date.value.year}`,
);

// ---------- Forma ----------
const form = reactive({
  type: "in" as SkladCreateType,
  skladHouseId: undefined as string | undefined,
  skladProductId: undefined as string | undefined,
  amount: null as number | null,
  price: null as number | null,
  firmId: undefined as string | undefined,
  categoryId: undefined as string | undefined,
  subCategoryId: undefined as string | undefined,
  employeeId: undefined as string | undefined,
  comment: "",
});

// Qaysi maydonlar kerak: turga qarab
const needs = computed(() => ({
  firm: form.type === "in",
  price: form.type === "in",
  category: form.type === "out" || form.type === "writeoff",
  employee: ["out", "issue", "return", "writeoff"].includes(form.type),
  employeeRequired: form.type === "issue" || form.type === "return",
}));

const employeeLabel = computed(() => {
  if (form.type === "out") return "Kim oldi";
  if (form.type === "issue") return "Kimga berildi";
  if (form.type === "return") return "Kim qaytardi";
  return "Kimning zimmasidan";
});

// ---------- Ro'yxatlar ----------
const houseItems = computed(() =>
  houseStore.houses.map((h) => ({ label: h.name, value: h._id })),
);

// Chiqimda faqat material, berish/qaytarish/hisobdan chiqarishda faqat inventar
const productItems = computed(() =>
  productStore.products
    .filter((p) => {
      if (form.type === "out") return p.type === "material";
      if (["issue", "return", "writeoff"].includes(form.type))
        return p.type === "inventory";
      return true;
    })
    .map((p) => ({ label: p.name, value: p._id, description: p.unit })),
);

const selectedProduct = computed(() =>
  productStore.products.find((p) => p._id === form.skladProductId),
);

const firmItems = computed(() =>
  firmStore.firms.map((f: any) => ({
    label: f.firmName,
    value: f._id,
    description: f.inn || undefined,
  })),
);

const categoryItems = computed(() =>
  categoryStore.categories.map((c: any) => ({
    label: c.categoryName,
    value: c._id,
  })),
);
const selectedCategory = computed(() =>
  categoryStore.categories.find((c: any) => c._id === form.categoryId),
);
const needsSub = computed(() => selectedCategory.value?.status === 1);
const subCategoryItems = computed(() =>
  (selectedCategory.value?.subCategories || []).map((s: any) => ({
    label: s.name,
    value: s._id,
  })),
);

const userItems = computed(() =>
  authStore.users.map((u: any) => ({
    label: `${u.fName} ${u.lName}`,
    value: u._id,
    description: u.role,
  })),
);

// Kirimda jami summa (faqat ko'rsatish uchun, server o'zi hisoblaydi)
const totalSum = computed(() =>
  Math.round((form.amount || 0) * (form.price || 0)),
);

// Tur almashsa, unga mos kelmaydigan qiymatlarni tozalaymiz
watch(
  () => form.type,
  () => {
    if (!productItems.value.some((p) => p.value === form.skladProductId))
      form.skladProductId = undefined;
    if (!needs.value.firm) form.firmId = undefined;
    if (!needs.value.price) form.price = null;
    if (!needs.value.category) {
      form.categoryId = undefined;
      form.subCategoryId = undefined;
    }
    if (!needs.value.employee) form.employeeId = undefined;
  },
);

watch(
  () => form.categoryId,
  () => {
    form.subCategoryId = undefined;
  },
);

// Modal ochilganda kerakli ro'yxatlarni yuklaymiz (hali yuklanmagan bo'lsa)
watch(open, async (v) => {
  if (!v) return;
  const tasks: Promise<unknown>[] = [];
  if (!productStore.products.length) tasks.push(productStore.getProducts());
  if (!houseStore.houses.length) tasks.push(houseStore.getHouses());
  if (!firmStore.firms.length) tasks.push(firmStore.getFirms());
  if (!categoryStore.categories.length)
    tasks.push(categoryStore.getAllCategories());
  if (!authStore.users.length) tasks.push(authStore.allUsers().catch(() => {}));
  await Promise.all(tasks);

  // Bitta ombor bo'lsa, o'zi tanlansin
  if (!form.skladHouseId && houseItems.value.length === 1) {
    form.skladHouseId = houseItems.value[0]?.value;
  }
});

const resetForm = () => {
  date.value = today(tz);
  Object.assign(form, {
    type: "in",
    skladProductId: undefined,
    amount: null,
    price: null,
    firmId: undefined,
    categoryId: undefined,
    subCategoryId: undefined,
    employeeId: undefined,
    comment: "",
  });
};

const showError = (description: string) =>
  toast.add({
    title: "Ma'lumot to'liq emas",
    description,
    color: "error",
    icon: "clarity:error-solid",
  });

const submit = async () => {
  // 1. Umumiy maydonlar
  if (!form.skladHouseId) return showError("Omborni tanlang");
  if (!form.skladProductId) return showError("Mahsulotni tanlang");
  if (!form.amount || form.amount <= 0) return showError("Miqdorni kiriting");
  if (
    selectedProduct.value?.unit === "dona" &&
    !Number.isInteger(form.amount)
  ) {
    return showError("Dona butun son bo'lishi kerak");
  }

  // 2. Turga qarab
  if (needs.value.price && (!form.price || form.price <= 0))
    return showError("Narxni kiriting");
  if (needs.value.firm && !form.firmId) return showError("Firmani tanlang");
  if (needs.value.category && !form.categoryId)
    return showError("Kategoriyani tanlang");
  if (needs.value.category && needsSub.value && !form.subCategoryId)
    return showError("Subkategoriyani tanlang");
  if (needs.value.employeeRequired && !form.employeeId)
    return showError("Xodimni tanlang");

  // 3. Backendga ketadigan ma'lumot: faqat shu turga kerakli maydonlar
  const payload = {
    type: form.type,
    date: date.value.toDate("UTC").toISOString(),
    skladHouseId: form.skladHouseId,
    skladProductId: form.skladProductId,
    amount: form.amount,
    price: needs.value.price ? form.price! : undefined,
    firmId: needs.value.firm ? form.firmId : undefined,
    categoryId: needs.value.category ? form.categoryId : undefined,
    subCategoryId:
      needs.value.category && needsSub.value ? form.subCategoryId : undefined,
    employeeId: needs.value.employee ? form.employeeId : undefined,
    comment: form.comment.trim() || undefined,
  };

  isLoading.value = true;
  const ok = await transactionStore.createTransaction(payload);
  isLoading.value = false;

  if (ok) {
    open.value = false;
    resetForm();
  }
};
</script>

<template>
  <UModal
    v-model:open="open"
    title="Yangi harakat"
    description="Ombordagi mahsulot harakati"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Harakat qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form
        id="sklad-transaction-form"
        class="space-y-4"
        @submit.prevent="submit"
      >
        <!-- Harakat turi -->
        <UFormField label="Harakat turi" required>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <button
              v-for="t in typeOptions"
              :key="t.value"
              type="button"
              class="flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left transition"
              :class="
                form.type === t.value
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-default hover:bg-elevated'
              "
              @click="form.type = t.value"
            >
              <span
                class="flex items-center gap-1.5 text-sm font-semibold text-highlighted"
              >
                <UIcon :name="skladTypeMeta[t.value].icon" class="size-4" />
                {{ skladTypeMeta[t.value].label }}
              </span>
              <span class="text-[11px] leading-snug text-muted">{{
                t.hint
              }}</span>
            </button>
          </div>
        </UFormField>

        <!-- Sana va ombor -->
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Sana" required>
            <UPopover>
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-calendar"
                class="w-full justify-start"
              >
                {{ dateLabel }}
              </UButton>
              <template #content>
                <UCalendar
                  v-model="date"
                  :max-value="maxDate"
                  :week-starts-on="1"
                  prevent-deselect
                  class="p-2"
                />
              </template>
            </UPopover>
          </UFormField>

          <UFormField label="Ombor" required>
            <USelect
              v-model="form.skladHouseId"
              :items="houseItems"
              placeholder="Tanlang"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Mahsulot va miqdor -->
        <div class="grid grid-cols-[1fr_8rem] gap-3">
          <UFormField label="Mahsulot" required>
            <USelectMenu
              v-model="form.skladProductId"
              :items="productItems"
              value-key="value"
              :placeholder="
                productItems.length ? 'Tanlang' : 'Mos mahsulot yo\'q'
              "
              class="w-full"
            />
          </UFormField>

          <UFormField
            :label="`Miqdor${selectedProduct ? ` (${selectedProduct.unit})` : ''}`"
            required
          >
            <UInput
              v-model.number="form.amount"
              type="number"
              min="0"
              :step="selectedProduct?.unit === 'dona' ? 1 : 0.001"
              placeholder="0"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Kirim: firma va narx -->
        <template v-if="needs.firm">
          <div class="grid grid-cols-[1fr_9rem] gap-3">
            <UFormField label="Firma" required>
              <USelectMenu
                v-model="form.firmId"
                :items="firmItems"
                value-key="value"
                :filter-fields="['label', 'description']"
                placeholder="Firmani tanlang"
                class="w-full"
              />
            </UFormField>

            <UFormField label="1 birlik narxi" required>
              <UInput
                v-model.number="form.price"
                type="number"
                min="0"
                placeholder="0"
                class="w-full"
              />
            </UFormField>
          </div>

          <div
            class="flex items-center justify-between rounded-xl border border-default bg-elevated/50 px-4 py-3 text-sm"
          >
            <span class="text-muted">
              Jami summa
              <span v-if="form.amount" class="text-dimmed">
                ({{ formatNumber(form.amount) }} ×
                {{ formatNumber(form.price || 0) }})
              </span>
            </span>
            <span class="font-semibold text-highlighted tabular-nums">{{
              formatMoney(totalSum)
            }}</span>
          </div>
        </template>

        <!-- Chiqim va hisobdan chiqarish: kategoriya -->
        <div
          v-if="needs.category"
          class="grid gap-3"
          :class="needsSub ? 'grid-cols-2' : 'grid-cols-1'"
        >
          <UFormField label="Xarajat kategoriyasi" required>
            <USelect
              v-model="form.categoryId"
              :items="categoryItems"
              placeholder="Tanlang"
              class="w-full"
            />
          </UFormField>

          <UFormField v-if="needsSub" label="Subkategoriya" required>
            <USelect
              v-model="form.subCategoryId"
              :items="subCategoryItems"
              :placeholder="
                subCategoryItems.length ? 'Tanlang' : 'Subkategoriya yo\'q'
              "
              :disabled="!subCategoryItems.length"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Xodim -->
        <UFormField
          v-if="needs.employee"
          :label="employeeLabel"
          :required="needs.employeeRequired"
          :hint="needs.employeeRequired ? undefined : 'Ixtiyoriy'"
          :description="
            form.type === 'writeoff'
              ? 'Bo\'sh qoldirilsa, ombordan hisobdan chiqariladi'
              : undefined
          "
        >
          <div class="flex gap-2">
            <USelectMenu
              v-model="form.employeeId"
              :items="userItems"
              value-key="value"
              :filter-fields="['label', 'description']"
              placeholder="Xodimni tanlang"
              class="flex-1"
            />
            <UButton
              v-if="form.employeeId && !needs.employeeRequired"
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              aria-label="Xodimni olib tashlash"
              @click="form.employeeId = undefined"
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
      <UButton
        label="Bekor qilish"
        color="neutral"
        variant="outline"
        :disabled="isLoading"
        @click="close"
      />
      <UButton
        type="submit"
        form="sklad-transaction-form"
        label="Saqlash"
        :loading="isLoading"
      />
    </template>
  </UModal>
</template>
