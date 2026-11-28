<script setup lang="ts">
import { useSkladHouseStore } from "~/stores/sklad/sklad.house";

const toast = useToast();
const skladHouseStore = useSkladHouseStore();

const open = ref(false);
const isLoading = ref(false);

// ---------- Forma ----------
const form = reactive({
  name: "",
  comment: "",
});

const resetForm = () => {
  Object.assign(form, { name: "", comment: "" });
};

const submit = async () => {
  // 1. Majburiy maydon
  if (!form.name.trim()) {
    toast.add({
      title: "Ma'lumot to'liq emas",
      description: "Ombor nomini kiriting",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  // 2. Backendga ketadigan ma'lumot
  const payload = {
    name: form.name.trim(),
    comment: form.comment.trim() || undefined,
  };

  isLoading.value = true;
  const ok = await skladHouseStore.createHouse(payload);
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
    title="Yangi ombor"
    description="Mahsulotlar saqlanadigan joy"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Ombor qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form id="sklad-house-form" class="space-y-4" @submit.prevent="submit">
        <UFormField label="Ombor nomi" required>
          <UInput
            v-model="form.name"
            placeholder="Masalan: Asosiy ombor"
            icon="i-lucide-warehouse"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Izoh" hint="Ixtiyoriy">
          <UTextarea
            v-model="form.comment"
            :rows="3"
            placeholder="Masalan: zapravka yonidagi konteyner"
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
        form="sklad-house-form"
        label="Saqlash"
        :loading="isLoading"
      />
    </template>
  </UModal>
</template>