<script setup lang="ts">
import { useTaskStore } from "~/stores/task/task";
import type { Task } from "~/types/store/task.type";

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<{ task: Task | null }>();

const taskStore = useTaskStore();
const isLoading = ref(false);
const comment = ref("");

watch(open, (v) => {
  if (v) comment.value = "";
});

const submit = async () => {
  if (!props.task) return;
  isLoading.value = true;
  const ok = await taskStore.updateTask(props.task._id, "done", comment.value.trim());
  isLoading.value = false;
  if (ok) open.value = false;
};
</script>

<template>
  <UModal
    v-model:open="open"
    title="Vazifani bajardim"
    :description="task?.title"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <UFormField label="Izoh" hint="Ixtiyoriy">
        <UTextarea
          v-model="comment"
          :rows="3"
          placeholder="Nima qilindi, natija qanday"
          class="w-full"
        />
      </UFormField>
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
        label="Bajardim"
        color="success"
        icon="i-lucide-check"
        :loading="isLoading"
        @click="submit"
      />
    </template>
  </UModal>
</template>