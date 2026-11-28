<script setup lang="ts">
import { useSkladProductStore } from "~/stores/sklad/sklad.product";
import { useSkladCategoryStore } from "~/stores/sklad/sklad.category";
import type { SkladUnit, SkladProductType } from "~/types/store/sklad.type";

const toast = useToast();
const skladProductStore = useSkladProductStore();
const skladCategoryStore = useSkladCategoryStore();

const open = ref(false);
const isLoading = ref(false);

// ---------- Tanlovlar ----------
const units: { label: string; value: SkladUnit }[] = [
  { label: "Dona", value: "dona" },
  { label: "Litr", value: "litr" },
  { label: "Kilogramm", value: "kg" },
  { label: "Kub", value: "kub" },
  { label: "Metr", value: "metr" },
];

const types = [
  {
    value: "material" as SkladProductType,
    label: "Material",
    description: "Ishlatilganda yo'q bo'ladi: moy, filtr, bolt",
    icon: "i-lucide-droplet",
  },
  {
    value: "inventory" as SkladProductType,
    label: "Inventar",
    description: "Xodimga beriladi va qaytariladi: klyuch, ombur",
    icon: "i-lucide-wrench",
  },
];

const categoryItems = computed(() =>
  skladCategoryStore.categories.map((c) => ({ label: c.name, value: c._id })),
);

// Modal ochilganda kategoriyalar yo'q bo'lsa, yuklaymiz
watch(open, (v) => {
  if (v && !skladCategoryStore.categories.length) {
    skladCategoryStore.getCategories();
  }
});

// ---------- Forma ----------
const form = reactive({
  name: "",
  skladCategoryId: undefined as string | undefined,
  unit: "dona" as SkladUnit,
  type: "material" as SkladProductType,
});

const resetForm = () => {
  Object.assign(form, {
    name: "",
    skladCategoryId: undefined,
    unit: "dona",
    type: "material",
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
  // 1. Majburiy maydonlar
  if (!form.name.trim()) return showError("Mahsulot nomini kiriting");
  if (!form.skladCategoryId) return showError("Kategoriyani tanlang");

  // 2. Backendga ketadigan ma'lumot
  const payload = {
    name: form.name.trim(),
    skladCategoryId: form.skladCategoryId,
    unit: form.unit,
    type: form.type,
  };

  isLoading.value = true;
  const ok = await skladProductStore.createProduct(payload);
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
    title="Yangi mahsulot"
    description="Omborda saqlanadigan material yoki inventar"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Mahsulot qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form id="sklad-product-form" class="space-y-4" @submit.prevent="submit">
        <!-- Nomi -->
        <UFormField label="Mahsulot nomi" required>
          <UInput
            v-model="form.name"
            placeholder="Masalan: Kompressor moyi 10W40"
            icon="i-lucide-package"
            class="w-full"
          />
        </UFormField>

        <!-- Kategoriya va birlik -->
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Kategoriya" required>
            <USelect
              v-model="form.skladCategoryId"
              :items="categoryItems"
              :placeholder="categoryItems.length ? 'Tanlang' : 'Kategoriya yo\'q'"
              :disabled="!categoryItems.length"
              class="w-full"
            />
          </UFormField>

          <UFormField label="O'lchov birligi" required>
            <USelect v-model="form.unit" :items="units" class="w-full" />
          </UFormField>
        </div>

        <!-- Kategoriya yo'q bo'lsa -->
        <p
          v-if="!categoryItems.length"
          class="flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning"
        >
          <UIcon name="i-lucide-info" class="size-4 shrink-0" />
          Avval
          <NuxtLink to="/sklad/category" class="font-medium underline">kategoriya</NuxtLink>
          yarating
        </p>

        <!-- Turi -->
        <UFormField label="Mahsulot turi" required>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="t in types"
              :key="t.value"
              type="button"
              class="flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition"
              :class="
                form.type === t.value
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-default hover:bg-elevated'
              "
              @click="form.type = t.value"
            >
              <div class="flex items-center gap-2">
                <UIcon
                  :name="t.icon"
                  class="size-4"
                  :class="form.type === t.value ? 'text-primary' : 'text-muted'"
                />
                <span class="text-sm font-semibold text-highlighted">{{ t.label }}</span>
              </div>
              <span class="text-xs leading-snug text-muted">{{ t.description }}</span>
            </button>
          </div>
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
        form="sklad-product-form"
        label="Saqlash"
        :loading="isLoading"
        :disabled="!categoryItems.length"
      />
    </template>
  </UModal>
</template>