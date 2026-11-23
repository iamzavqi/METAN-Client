<script setup lang="ts">
import { useFirmStore } from "~/stores/sale/firm";

const toast = useToast();
const firmStore = useFirmStore();

const open = ref(false);
const isLoading = ref(false);

// ---------- Forma ----------
const form = reactive({
  firmName: "",
  inn: "", // string: raqam bo'lsa ham matn sifatida saqlanadi
  phone: "",
});

const resetForm = () => {
  Object.assign(form, {
    firmName: "",
    inn: "",
    phone: "",
  });
};

const showError = (title: string, description: string) => {
  toast.add({ title, description, color: "error", icon: "clarity:error-solid" });
};

const submit = async () => {
  // 1. Majburiy maydon
  if (!form.firmName.trim()) {
    showError("Ma'lumot to'liq emas", "Firma nomini kiriting");
    return;
  }

  // 2. INN: yozilgan bo'lsa, faqat 9 ta raqam
  const inn = form.inn.replace(/\s/g, "");
  if (inn && !/^\d{9}$/.test(inn)) {
    showError("INN noto'g'ri", "INN 9 ta raqamdan iborat bo'lishi kerak");
    return;
  }

  // 3. Telefon: yozilgan bo'lsa, +998 va 9 ta raqam
  let phone = form.phone.replace(/\D/g, ""); // faqat raqamlar qoladi
  if (phone.length === 9) phone = "998" + phone; // 901234567 → 998901234567
  if (phone && !/^998\d{9}$/.test(phone)) {
    showError("Telefon raqami noto'g'ri", "Masalan: +998 90 123 45 67");
    return;
  }

  // 4. Backendga ketadigan ma'lumot
  const payload = {
    firmName: form.firmName.trim(),
    inn,
    phone: phone ? "+" + phone : "",
  };

  isLoading.value = true;
  const ok = await firmStore.createFirm(payload);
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
    title="Yangi firma"
    description="Gaz oladigan mijoz firmani qo'shing"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Firma qo'shish" icon="i-lucide-plus" />

    <template #body>
      <form id="firm-form" class="space-y-4" @submit.prevent="submit">
        <UFormField label="Firma nomi" required>
          <UInput
            v-model="form.firmName"
            placeholder='Masalan: "Avto Trans" MChJ'
            icon="i-lucide-building-2"
            class="w-full"
          />
        </UFormField>

        <UFormField label="INN" hint="Ixtiyoriy">
          <UInput
            v-model="form.inn"
            inputmode="numeric"
            maxlength="11"
            placeholder="301234567"
            icon="i-lucide-hash"
            class="w-full font-mono"
          />
        </UFormField>

        <UFormField label="Telefon" hint="Ixtiyoriy">
          <UInput
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            maxlength="19"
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
      <UButton
        type="submit"
        form="firm-form"
        label="Saqlash"
        :loading="isLoading"
      />
    </template>
  </UModal>
</template>