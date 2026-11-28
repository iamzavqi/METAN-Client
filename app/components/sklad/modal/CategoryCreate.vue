<script setup lang="ts">
import { useSkladCategoryStore } from "~/stores/sklad/sklad.category";

const toast = useToast();
const skladCategoryStore = useSkladCategoryStore();

const open = ref(false);
const isLoading = ref(false);

// ---------- Forma ----------
const form = reactive({
  name: "",
  description: "",
});

const resetForm = () => {
  Object.assign(form, { name: "", description: "" });
};

const submit = async () => {
  // 1. Majburiy maydon
  if (!form.name.trim()) {
    toast.add({
      title: "Ma'lumot to'liq emas",
      description: "Kategoriya nomini kiriting",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  // 2. Backendga ketadigan ma'lumot
  const payload = {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
  };

  isLoading.value = true;
  const ok = await skladCategoryStore.createCategory(payload);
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
    title="Yangi kategoriya"
    description="Ombordagi mahsulotlarni guruhlash uchun"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Kategoriya qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form id="sklad-category-form" class="space-y-4" @submit.prevent="submit">
        <UFormField label="Kategoriya nomi" required>
          <UInput
            v-model="form.name"
            placeholder="Masalan: Ehtiyot qismlar"
            icon="i-lucide-folder"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Izoh" hint="Ixtiyoriy">
          <UTextarea
            v-model="form.description"
            :rows="3"
            placeholder="Bu kategoriyaga qanday mahsulotlar kiradi"
            class="w-full"
          />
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
        form="sklad-category-form"
        label="Saqlash"
        :loading="isLoading"
      />
    </template>
  </UModal>
</template>