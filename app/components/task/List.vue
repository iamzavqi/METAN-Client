<script lang="ts" setup>
import { formatDate } from "~/utils/format";
import { taskStatusMeta, deadlineState, deadlineText, lastRejection } from "~/utils/taskLabels";
import { useTaskStore } from "~/stores/task/task";
import { useAuthStore } from "~/stores/auth";
import type { Task } from "~/types/store/task.type";

const taskStore = useTaskStore();
const authStore = useAuthStore();

const isManager = computed(() => authStore.hasRole("ceo", "director", "admin"));

// ---------- Holat bo'yicha filtr ----------
const statusTabs = [
  { label: "Hammasi", value: "all" },
  { label: "Bajarilmoqda", value: "in_progress" },
  { label: "Tekshiruvda", value: "review" },
  { label: "Tasdiqlangan", value: "approved" },
];
const status = ref("all");

const loading = ref(true);
const load = async () => {
  loading.value = true;
  try {
    await taskStore.getTasks(status.value === "all" ? undefined : status.value);
  } finally {
    loading.value = false;
  }
};
onMounted(load);
watch(status, load);

// Socket orqali kelgan vazifa joriy filtrga tushmasa, ro'yxatda ko'rinmasin
const visibleTasks = computed(() =>
  status.value === "all"
    ? taskStore.tasks
    : taskStore.tasks.filter((t) => t.status === status.value),
);

// ---------- Men uchun ----------
const myAssignment = (task: Task) =>
  task.assignees.find((a) => a.userId?._id === authStore.user?._id);

const canMarkDone = (task: Task) =>
  task.status === "in_progress" && myAssignment(task)?.status === "pending";

// ---------- Modallar ----------
const selected = ref<Task | null>(null);
const doneOpen = ref(false);
const reviewOpen = ref(false);

const openDone = (task: Task) => {
  selected.value = task;
  doneOpen.value = true;
};
const openReview = (task: Task) => {
  selected.value = task;
  reviewOpen.value = true;
};

// Modal ochiq turganda socket orqali yangilansa, ichidagi ma'lumot ham yangilansin
watch(
  () => taskStore.tasks,
  () => {
    if (selected.value) {
      selected.value = taskStore.tasks.find((t) => t._id === selected.value!._id) ?? selected.value;
    }
  },
  { deep: true },
);

const deadlineClass: Record<string, string> = {
  overdue: "text-error",
  soon: "text-warning",
  normal: "text-muted",
  done: "text-dimmed",
};
</script>

<template>
  <div class="space-y-4">
    <!-- Filtr -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex rounded-lg border border-default p-0.5">
        <UButton
          v-for="tab in statusTabs"
          :key="tab.value"
          :label="tab.label"
          size="sm"
          :variant="status === tab.value ? 'soft' : 'ghost'"
          :color="status === tab.value ? 'primary' : 'neutral'"
          @click="status = tab.value;"
        />
      </div>
      <p v-if="!loading" class="ml-auto text-sm text-muted">{{ visibleTasks.length }} ta vazifa</p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="grid gap-4 lg:grid-cols-2">
      <USkeleton v-for="i in 4" :key="i" class="h-48 w-full rounded-2xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!visibleTasks.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-list-checks" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Vazifa yo'q</p>
      <p class="mt-1 text-sm text-muted">
        {{ isManager ? "Xodimlarga vazifa bering" : "Sizga hali vazifa berilmagan" }}
      </p>
    </div>

    <!-- Kartochkalar -->
    <div v-else class="grid gap-4 lg:grid-cols-2">
      <div
        v-for="t in visibleTasks"
        :key="t._id"
        class="flex flex-col gap-4 rounded-2xl border bg-default p-5 shadow-xs"
        :class="t.isOverdue || lastRejection(t) ? 'border-error/40' : 'border-default'"
      >
        <!-- Sarlavha va holat -->
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="font-semibold text-highlighted">{{ t.title }}</p>
            <p v-if="t.description" class="mt-1 line-clamp-2 text-sm text-muted">
              {{ t.description }}
            </p>
          </div>

          <UBadge
            v-if="lastRejection(t) && t.status === 'in_progress'"
            label="Qaytarildi"
            color="error"
            icon="i-lucide-undo-2"
            variant="subtle"
            class="shrink-0"
          />
          <UBadge
            v-else
            :label="taskStatusMeta[t.status].label"
            :color="taskStatusMeta[t.status].color"
            :icon="taskStatusMeta[t.status].icon"
            variant="subtle"
            class="shrink-0"
          />
        </div>

        <!-- Rad etilgan: sababi hammaga ko'rinadi -->
        <div
          v-if="lastRejection(t)"
          class="flex items-start gap-2.5 rounded-xl border border-error/20 bg-error/5 px-3 py-2.5"
        >
          <UIcon name="i-lucide-message-square-warning" class="mt-0.5 size-4 shrink-0 text-error" />
          <div class="min-w-0 text-xs">
            <p class="font-medium text-error">
              Rad etildi
              <span class="font-normal capitalize text-muted">
                · {{ lastRejection(t)!.userId?.fName }} {{ lastRejection(t)!.userId?.lName?.[0] }}.,
                {{ formatDate(lastRejection(t)!.at) }}
              </span>
            </p>
            <p class="mt-0.5 whitespace-pre-line text-default">{{ lastRejection(t)!.comment }}</p>
          </div>
        </div>

        <!-- Muddat -->
        <div class="flex items-center gap-1.5 text-xs" :class="deadlineClass[deadlineState(t)]">
          <UIcon
            :name="t.isOverdue ? 'i-lucide-alarm-clock-off' : 'i-lucide-calendar-clock'"
            class="size-4"
          />
          <span>{{ formatDate(t.deadline) }}</span>
          <span>·</span>
          <span class="font-medium">{{ deadlineText(t) }}</span>
        </div>

        <!-- Bajarilishi -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span class="text-muted">Bajarildi</span>
            <span class="font-medium tabular-nums text-highlighted">
              {{ t.doneCount }}/{{ t.assignees.length }} · {{ t.progress }}%
            </span>
          </div>
          <UProgress
            :model-value="t.progress"
            size="sm"
            :color="t.progress === 100 ? 'success' : 'primary'"
          />
        </div>

        <!-- Xodimlar -->
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="a in t.assignees"
            :key="a.userId?._id"
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs capitalize"
            :class="a.status === 'done' ? 'bg-success/10 text-success' : 'bg-elevated text-muted'"
            :title="a.status === 'done' ? 'Bajardi' : 'Bajarmagan'"
          >
            <UIcon
              :name="a.status === 'done' ? 'i-lucide-check' : 'i-lucide-circle-dashed'"
              class="size-3"
            />
            {{ a.userId?.fName }} {{ a.userId?.lName?.[0] }}.
          </span>
        </div>

        <!-- Pastki qism -->
        <div class="mt-auto flex items-center justify-between gap-3 border-t border-default pt-3">
          <span class="text-xs capitalize text-dimmed">
            {{ t.createdBy?.fName }} {{ t.createdBy?.lName?.[0] }}. · {{ formatDate(t.createdAt) }}
          </span>

          <div class="flex gap-2">
            <!-- Xodim: men bajardim -->
            <UButton
              v-if="canMarkDone(t)"
              label="Bajardim"
              icon="i-lucide-check"
              color="success"
              size="sm"
              @click="openDone(t)"
            />
            <UBadge
              v-else-if="myAssignment(t)?.status === 'done'"
              label="Siz bajardingiz"
              color="success"
              variant="subtle"
              icon="i-lucide-check"
            />

            <!-- Rahbar: ko'rib chiqish -->
            <UButton
              v-if="isManager"
              :label="t.status === 'review' ? 'Tekshirish' : 'Batafsil'"
              :color="t.status === 'review' ? 'warning' : 'neutral'"
              :variant="t.status === 'review' ? 'solid' : 'outline'"
              size="sm"
              trailing-icon="i-lucide-chevron-right"
              @click="openReview(t)"
            />
          </div>
        </div>
      </div>
    </div>

    <TaskModalDone v-model:open="doneOpen" :task="selected" />
    <TaskModalReview v-model:open="reviewOpen" :task="selected" />
  </div>
</template>