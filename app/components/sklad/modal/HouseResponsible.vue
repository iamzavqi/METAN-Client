<script setup lang="ts">
import { useSkladHouseStore } from "~/stores/sklad/sklad.house";
import { useAuthStore } from "~/stores/auth";

const props = defineProps<{ houseId: string; currentUserId?: string | null }>();

const toast = useToast();
const skladHouseStore = useSkladHouseStore();
const authStore = useAuthStore();

const open = ref(false);
const isLoading = ref(false);

const userItems = computed(() =>
  authStore.users.map((u: any) => ({
    label: `${u.fName} ${u.lName}`,
    value: u._id,
    description: u.role,
  })),
);

// Modal ochilganda xodimlar yo'q bo'lsa, yuklaymiz va hozirgi mas'ulni tanlab qo'yamiz
watch(open, async (v) => {
  if (!v) return;
  form.responsibleUserId = props.currentUserId || undefined;
  form.comment = "";
  if (!authStore.users.length) {
    try {
      await authStore.allUsers();
    } catch {
      // xato toast'ini store o'zi ko'rsatadi
    }
  }
});

// ---------- Forma ----------
const form = reactive({
  responsibleUserId: undefined as string | undefined,
  comment: "",
});

const submit = async () => {
  if (!form.responsibleUserId) {
    toast.add({
      title: "Ma'lumot to'liq emas",
      description: "Mas'ul xodimni tanlang",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  if (form.responsibleUserId === props.currentUserId) {
    open.value = false;
    return;
  }

  isLoading.value = true;
  const ok = await skladHouseStore.setResponsible(props.houseId, {
    responsibleUserId: form.responsibleUserId,
    comment: form.comment.trim() || undefined,
  });
  isLoading.value = false;

  if (ok) open.value = false;
};
</script>

<template>
  <UModal
    v-model:open="open"
    title="Mas'ul tayinlash"
    description="Ombor uchun javobgar xodim"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton
      :label="currentUserId ? 'Almashtirish' : 'Mas\'ul tayinlash'"
      icon="i-lucide-user-cog"
      color="neutral"
      variant="outline"
      size="sm"
    />

    <template #body>
      <form id="sklad-responsible-form" class="space-y-4" @submit.prevent="submit">
        <UFormField label="Mas'ul xodim" required>
          <USelectMenu
            v-model="form.responsibleUserId"
            :items="userItems"
            value-key="value"
            :filter-fields="['label', 'description']"
            placeholder="Xodimni tanlang"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Izoh" hint="Ixtiyoriy">
          <UTextarea
            v-model="form.comment"
            :rows="2"
            placeholder="Masalan: oldingi mas'ul ishdan ketdi"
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
        form="sklad-responsible-form"
        label="Saqlash"
        :loading="isLoading"
      />
    </template>
  </UModal>
</template>