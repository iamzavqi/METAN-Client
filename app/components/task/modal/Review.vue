<script setup lang="ts">
import { formatDate } from "~/utils/format";
import { roleLabel } from "~/utils/roles";
import { taskStatusMeta, deadlineText } from "~/utils/taskLabels";
import { useTaskStore } from "~/stores/task/task";
import type { Task } from "~/types/store/task.type";

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<{ task: Task | null }>();

const toast = useToast();
const taskStore = useTaskStore();

const pending = ref<"approve" | "reject" | null>(null);
const comment = ref("");

watch(open, (v) => {
  if (v) comment.value = "";
});

const review = async (action: "approve" | "reject") => {
  if (!props.task || pending.value) return;

  if (action === "reject" && !comment.value.trim()) {
    toast.add({
      title: "Sabab kiritilmagan",
      description: "Rad etish sababini yozing",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  pending.value = action;
  const ok = await taskStore.updateTask(props.task._id, action, comment.value.trim());
  pending.value = null;
  if (ok) open.value = false;
};

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
</script>

<template>
  <UModal
    v-model:open="open"
    :title="task?.title"
    :dismissible="!pending"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <div v-if="task" class="space-y-5">
        <!-- Holat, muddat, foiz -->
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            :label="taskStatusMeta[task.status].label"
            :color="taskStatusMeta[task.status].color"
            :icon="taskStatusMeta[task.status].icon"
            variant="subtle"
          />
          <UBadge
            :label="`${formatDate(task.deadline)} · ${deadlineText(task)}`"
            :color="task.isOverdue ? 'error' : 'neutral'"
            icon="i-lucide-calendar-clock"
            variant="subtle"
          />
        </div>

        <p v-if="task.description" class="whitespace-pre-line text-sm text-default">
          {{ task.description }}
        </p>

        <!-- Bajarilishi -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="font-medium text-highlighted">Bajarilishi</span>
            <span class="tabular-nums text-muted">
              {{ task.doneCount }} / {{ task.assignees.length }} · {{ task.progress }}%
            </span>
          </div>
          <UProgress :model-value="task.progress" :color="task.progress === 100 ? 'success' : 'primary'" />
        </div>

        <!-- Xodimlar -->
        <ul class="divide-y divide-default rounded-xl border border-default">
          <li
            v-for="a in task.assignees"
            :key="a.userId?._id"
            class="flex items-start gap-3 px-4 py-3"
          >
            <div
              class="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold uppercase"
              :class="a.status === 'done' ? 'bg-success/15 text-success' : 'bg-elevated text-muted'"
            >
              <UIcon v-if="a.status === 'done'" name="i-lucide-check" class="size-4" />
              <template v-else>{{ a.userId?.fName?.[0] }}{{ a.userId?.lName?.[0] }}</template>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-sm font-medium capitalize text-highlighted">
                  {{ a.userId?.fName }} {{ a.userId?.lName }}
                  <span class="ml-1 text-xs font-normal text-muted">{{ roleLabel(a.userId?.role) }}</span>
                </p>
                <span v-if="a.doneAt" class="shrink-0 text-xs text-success">
                  {{ formatDate(a.doneAt) }}, {{ time(a.doneAt) }}
                </span>
                <span v-else class="shrink-0 text-xs text-dimmed">Bajarilmagan</span>
              </div>
              <p v-if="a.comment" class="mt-1 rounded-lg bg-elevated/60 px-2.5 py-1.5 text-xs text-muted">
                {{ a.comment }}
              </p>
            </div>
          </li>
        </ul>

        <!-- Oldingi qarorlar -->
        <div v-if="task.reviews.length" class="space-y-2">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">Tarix</p>
          <div
            v-for="(r, i) in task.reviews"
            :key="i"
            class="flex items-start gap-2 text-xs"
          >
            <UIcon
              :name="r.action === 'approved' ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
              class="mt-0.5 size-4 shrink-0"
              :class="r.action === 'approved' ? 'text-success' : 'text-error'"
            />
            <p class="text-muted">
              <span class="capitalize text-highlighted">{{ r.userId?.fName }}</span>
              {{ r.action === "approved" ? "tasdiqladi" : "rad etdi" }} · {{ formatDate(r.at) }}
              <span v-if="r.comment" class="block text-default">{{ r.comment }}</span>
            </p>
          </div>
        </div>

        <!-- Qaror -->
        <UFormField
          v-if="task.status !== 'approved'"
          label="Izoh"
          description="Rad etishda majburiy"
        >
          <UTextarea v-model="comment" :rows="2" class="w-full" />
        </UFormField>
      </div>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Yopish"
        color="neutral"
        variant="ghost"
        :disabled="!!pending"
        @click="close"
      />
      <template v-if="task && task.status !== 'approved'">
        <UButton
          label="Rad etish"
          color="error"
          variant="soft"
          icon="i-lucide-x"
          :loading="pending === 'reject'"
          :disabled="!!pending"
          @click="review('reject')"
        />
        <UButton
          label="Tasdiqlash"
          color="success"
          icon="i-lucide-check"
          :loading="pending === 'approve'"
          :disabled="!!pending || task.doneCount === 0"
          @click="review('approve')"
        />
      </template>
    </template>
  </UModal>
</template>