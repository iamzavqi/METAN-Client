<script setup lang="ts">
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { roleLabel } from "~/utils/roles";
import { useTaskStore } from "~/stores/task/task";
import { useAuthStore } from "~/stores/auth";

const toast = useToast();
const taskStore = useTaskStore();
const authStore = useAuthStore();

const open = ref(false);
const isLoading = ref(false);

// ---------- Muddat ----------
const tz = getLocalTimeZone();
const minDate = today(tz); // o'tgan kunni tanlab bo'lmaydi
const deadline = shallowRef<CalendarDate>(today(tz).add({ days: 1 }));
const months = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];
const deadlineLabel = computed(
  () => `${deadline.value.day}-${months[deadline.value.month - 1]}, ${deadline.value.year}`,
);

// ---------- Xodimlar ----------
// O'zini biriktirib bo'lmaydi, bloklanganlar ko'rinmaydi
const userItems = computed(() =>
  authStore.users
    .filter((u: any) => u._id !== authStore.user?._id && u.activated !== false)
    .map((u: any) => ({
      label: `${u.fName} ${u.lName}`,
      value: u._id,
      description: roleLabel(u.role),
    })),
);

watch(open, async (v) => {
  if (v && !authStore.users.length) {
    try {
      await authStore.allUsers();
    } catch {
      // xato toast'ini store o'zi ko'rsatadi
    }
  }
});

// ---------- Forma ----------
const form = reactive({
  title: "",
  description: "",
  assignees: [] as string[],
});

const resetForm = () => {
  Object.assign(form, { title: "", description: "", assignees: [] });
  deadline.value = today(tz).add({ days: 1 });
};

const showError = (description: string) =>
  toast.add({ title: "Ma'lumot to'liq emas", description, color: "error", icon: "clarity:error-solid" });

const submit = async () => {
  if (!form.title.trim()) return showError("Vazifa nomini kiriting");
  if (!form.assignees.length) return showError("Kamida bitta xodim biriktiring");

  // Muddat: tanlangan kunning oxiri (mahalliy vaqt bilan 23:59)
  const d = deadline.value;
  const deadlineIso = new Date(d.year, d.month - 1, d.day, 23, 59, 59).toISOString();

  isLoading.value = true;
  const ok = await taskStore.createTask({
    title: form.title.trim(),
    description: form.description.trim() || undefined,
    deadline: deadlineIso,
    assignees: form.assignees,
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
    title="Yangi vazifa"
    description="Biriktirilgan xodimlarga darhol xabar boradi"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Vazifa berish" icon="i-lucide-plus" />

    <template #body>
      <form id="task-form" class="space-y-4" @submit.prevent="submit">
        <UFormField label="Vazifa" required>
          <UInput
            v-model="form.title"
            placeholder="Masalan: Kompressorni texnik ko'rikdan o'tkazish"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Tavsif" hint="Ixtiyoriy">
          <UTextarea
            v-model="form.description"
            :rows="3"
            placeholder="Nima qilish kerak, qanday natija kutilmoqda"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Muddat" required description="Tanlangan kun oxirigacha">
          <UPopover>
            <UButton
              color="neutral"
              variant="outline"
              icon="i-lucide-calendar-clock"
              trailing-icon="i-lucide-chevron-down"
              class="w-full justify-between"
            >
              {{ deadlineLabel }}
            </UButton>
            <template #content>
              <UCalendar
                v-model="deadline"
                :min-value="minDate"
                :week-starts-on="1"
                prevent-deselect
                class="p-2"
              />
            </template>
          </UPopover>
        </UFormField>

        <UFormField label="Xodimlar" required>
          <USelectMenu
            v-model="form.assignees"
            :items="userItems"
            value-key="value"
            multiple
            :filter-fields="['label', 'description']"
            placeholder="Xodimlarni tanlang"
            class="w-full"
          />
        </UFormField>

        <!-- Tanlangan xodimlar -->
        <div v-if="form.assignees.length" class="flex flex-wrap gap-1.5">
          <UBadge
            v-for="id in form.assignees"
            :key="id"
            :label="userItems.find((u) => u.value === id)?.label"
            color="primary"
            variant="subtle"
            class="capitalize"
          />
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
      <UButton type="submit" form="task-form" label="Yuborish" :loading="isLoading" />
    </template>
  </UModal>
</template>