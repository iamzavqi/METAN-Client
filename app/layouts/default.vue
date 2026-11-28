<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useTaskStore } from "~/stores/task/task";
import { useAuthStore } from "~/stores/auth";
import { lastRejection } from "~/utils/taskLabels";

// ---------- Mobil menyu ----------
const isMobileMenuOpen = ref(false);
const route = useRoute();

// Sahifa o'zgarganda mobil menyuni avtomatik yopish
watch(
  () => route.path,
  () => {
    isMobileMenuOpen.value = false;
  },
);

// ---------- Socket ----------
const taskStore = useTaskStore();
const authStore = useAuthStore();
const toast = useToast();
const { connect, on } = useSocket();

// Yangi vazifa: qaysi sahifada bo'lmasin, bildirishnoma chiqadi
on("task:new", (task) => {
  taskStore.upsertTask(task);
  toast.add({
    title: "Sizga yangi vazifa",
    description: task.title,
    icon: "i-lucide-list-checks",
    color: "info",
    actions: [
      {
        label: "Ko'rish",
        onClick: () => {
          navigateTo("/task");
        },
      },
    ],
  });
});

// Vazifa yangilandi: ro'yxat yangilanadi, rad etilgan bo'lsa biriktirilgan xodimga xabar
on("task:updated", (task) => {
  taskStore.upsertTask(task);

  const rejection = lastRejection(task);
  const isAssignee = task.assignees.some((a: any) => a.userId?._id === authStore.user?._id);
  // Faqat hozirgina rad etilgan bo'lsa (eski rad etishlar uchun qayta xabar chiqmasin)
  const isFresh = rejection && Date.now() - new Date(rejection.at).getTime() < 60_000;

  if (rejection && isAssignee && isFresh) {
    toast.add({
      title: "Vazifa qaytarildi",
      description: `${task.title}: ${rejection.comment}`,
      icon: "i-lucide-undo-2",
      color: "error",
      actions: [
        {
          label: "Ko'rish",
          onClick: () => {
            navigateTo("/task");
          },
        },
      ],
    });
  }
});

onMounted(() => {
  connect();
});
</script>

<template>
  <div
    class="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-default transition-colors duration-300"
  >
    <div class="flex mx-auto">
      <div
        class="hidden sm:block w-64 h-screen sticky top-0 overflow-hidden border-r border-default z-20"
      >
        <menu-bar />
      </div>

      <div
        class="flex-1 w-full min-w-0 px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8 pb-28 sm:pb-8"
      >
        <div class="sticky top-3 sm:top-4 z-10 mb-4 sm:mb-6">
          <HeroBar />
        </div>
        <slot></slot>
      </div>
    </div>

    <!-- <BottomNav /> -->
  </div>
</template>