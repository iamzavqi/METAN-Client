<script setup lang="ts">
useHead({ title: "Sklad harakatlari" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});
</script>

<template>
  <div class="space-y-6">
    <div class="space-y-3">
      <!-- Orqaga -->
      <NuxtLink
        to="/sklad"
        class="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-highlighted"
      >
        <UIcon name="i-lucide-arrow-left" class="size-4" />
        Sklad
      </NuxtLink>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">Harakatlar</h1>
          <p class="text-sm text-muted">Kirim, chiqim, berish, qaytarish va hisobdan chiqarish</p>
        </div>
        <SkladModalTransactionCreate />
      </div>
    </div>

    <SkladTableTransaction />
  </div>
</template>