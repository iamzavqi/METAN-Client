<script setup lang="ts">
import { roleMeta } from "~/utils/roles";
import { useAuthStore } from "~/stores/auth";

const toast = useToast();
const authStore = useAuthStore();

const open = ref(false);
const isLoading = ref(false);
const showPassword = ref(false);

const roleItems = Object.entries(roleMeta).map(([value, m]) => ({ label: m.label, value }));

const companyItems = computed(() =>
  authStore.companies.map((c: any) => ({ label: c.companyName, value: c._id })),
);

// Modal ochilganda kompaniyalar yo'q bo'lsa, yuklaymiz
watch(open, async (v) => {
  if (!v) return;
  if (!authStore.companies.length) {
    try {
      await authStore.allCompany();
    } catch {
      // xato toast'ini store o'zi ko'rsatadi
    }
  }
  // Bitta kompaniya bo'lsa, o'zi tanlansin
  const only = companyItems.value.length === 1 ? companyItems.value[0] : undefined;
  if (!form.companyId && only) form.companyId = only.value;
});

const form = reactive({
  fName: "",
  lName: "",
  phone: "",
  userName: "",
  password: "",
  role: undefined as string | undefined,
  companyId: undefined as string | undefined,
});

const resetForm = () => {
  Object.assign(form, {
    fName: "",
    lName: "",
    phone: "",
    userName: "",
    password: "",
    role: undefined,
    companyId: undefined,
  });
  showPassword.value = false;
};

const showError = (description: string) =>
  toast.add({ title: "Tekshiring", description, color: "error", icon: "clarity:error-solid" });

const submit = async () => {
  // 1. Majburiy maydonlar
  if (!form.fName.trim() || !form.lName.trim()) return showError("Ism va familiyani kiriting");
  if (!form.role) return showError("Rolni tanlang");
  if (!form.companyId) return showError("Kompaniyani tanlang");

  // 2. Login: faqat lotin harflari, raqam, nuqta va pastki chiziq
  const userName = form.userName.trim().toLowerCase();
  if (!/^[a-z0-9._]{3,30}$/.test(userName)) {
    return showError("Login 3–30 ta belgi: lotin harflari, raqam, nuqta yoki pastki chiziq");
  }

  // 3. Parol
  if (form.password.length < 6) return showError("Parol kamida 6 ta belgidan iborat bo'lsin");

  // 4. Telefon: +998 va 9 ta raqam
  let phone = form.phone.replace(/\D/g, "");
  if (phone.length === 9) phone = "998" + phone;
  if (!/^998\d{9}$/.test(phone)) return showError("Telefon raqami noto'g'ri. Masalan: +998 90 123 45 67");

  isLoading.value = true;
  const ok = await authStore.regisUser({
    fName: form.fName.trim(),
    lName: form.lName.trim(),
    phone: "+" + phone,
    userName,
    password: form.password,
    role: form.role,
    companyId: form.companyId,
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
    title="Yangi xodim"
    description="Tizimga kirish uchun hisob yaratiladi"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Xodim qo'shish" icon="i-lucide-user-plus" />

    <template #body>
      <form id="user-form" class="space-y-4" @submit.prevent="submit">
        <!-- Ism va familiya -->
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Ism" required>
            <UInput v-model="form.fName" placeholder="Alisher" class="w-full" />
          </UFormField>
          <UFormField label="Familiya" required>
            <UInput v-model="form.lName" placeholder="Karimov" class="w-full" />
          </UFormField>
        </div>

        <!-- Telefon -->
        <UFormField label="Telefon" required>
          <UInput
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            placeholder="+998 90 123 45 67"
            icon="i-lucide-phone"
            class="w-full"
          />
        </UFormField>

        <!-- Rol va kompaniya -->
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Rol" required>
            <USelect v-model="form.role" :items="roleItems" placeholder="Tanlang" class="w-full" />
          </UFormField>
          <UFormField label="Kompaniya" required>
            <USelect
              v-model="form.companyId"
              :items="companyItems"
              placeholder="Tanlang"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Login va parol -->
        <div class="space-y-4 rounded-xl border border-default bg-elevated/40 p-4">
          <p class="flex items-center gap-2 text-xs font-medium text-muted">
            <UIcon name="i-lucide-key-round" class="size-4" />
            Tizimga kirish ma'lumotlari
          </p>

          <UFormField label="Login" required>
            <UInput
              v-model="form.userName"
              placeholder="alisher.k"
              icon="i-lucide-at-sign"
              autocomplete="off"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Parol" required description="Kamida 6 ta belgi">
            <UInput
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
              icon="i-lucide-lock-keyhole"
              autocomplete="new-password"
              class="w-full"
            >
              <template #trailing>
                <UButton
                  :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  color="neutral"
                  variant="link"
                  size="sm"
                  :aria-label="showPassword ? 'Parolni yashirish' : 'Parolni ko\'rsatish'"
                  @click="showPassword = !showPassword;"
                />
              </template>
            </UInput>
          </UFormField>
        </div>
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
      <UButton type="submit" form="user-form" label="Saqlash" :loading="isLoading" />
    </template>
  </UModal>
</template>