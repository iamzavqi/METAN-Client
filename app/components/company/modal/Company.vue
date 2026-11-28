<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";

const toast = useToast();
const authStore = useAuthStore();

const open = ref(false);
const isLoading = ref(false);

const form = reactive({
  companyName: "",
  phone: "",
});

const resetForm = () => {
  Object.assign(form, { companyName: "", phone: "" });
};

const submit = async () => {
  if (!form.companyName.trim()) {
    toast.add({
      title: "Ma'lumot to'liq emas",
      description: "Kompaniya nomini kiriting",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  // Telefon: yozilgan bo'lsa, +998 va 9 ta raqam
  let phone = form.phone.replace(/\D/g, "");
  if (phone.length === 9) phone = "998" + phone;
  if (phone && !/^998\d{9}$/.test(phone)) {
    toast.add({
      title: "Telefon raqami noto'g'ri",
      description: "Masalan: +998 90 123 45 67",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  isLoading.value = true;
  const ok = await authStore.regisCompany({
    companyName: form.companyName.trim(),
    phone: phone ? "+" + phone : undefined,
  });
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
    title="Yangi kompaniya"
    description="Tizimdan foydalanadigan korxona"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Kompaniya qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form id="company-form" class="space-y-4" @submit.prevent="submit">
        <UFormField label="Kompaniya nomi" required>
          <UInput
            v-model="form.companyName"
            placeholder="Masalan: YuGaz"
            icon="i-lucide-building"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Telefon" hint="Ixtiyoriy">
          <UInput
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            placeholder="+998 90 123 45 67"
            icon="i-lucide-phone"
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
      <UButton type="submit" form="company-form" label="Saqlash" :loading="isLoading" />
    </template>
  </UModal>
</template>