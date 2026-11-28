<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";

useHead({ title: "Vazifalar" });
definePageMeta({
  middleware: ["check-user"],
});

const authStore = useAuthStore();

const isManager = computed(() => authStore.hasRole("ceo", "director", "admin"));
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Vazifalar</h1>
        <p class="text-sm text-muted">
          {{ isManager ? "Xodimlarga berilgan vazifalar" : "Sizga berilgan vazifalar" }}
        </p>
      </div>
      <TaskModalCreate v-if="isManager" />
    </div>

    <TaskList />
  </div>
</template>