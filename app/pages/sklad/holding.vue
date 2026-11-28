<script setup lang="ts">
useHead({ title: "Xodimlardagi inventar" });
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
          <h1 class="text-xl font-semibold text-highlighted">Xodimlardagi inventar</h1>
          <p class="text-sm text-muted">Kimda qaysi inventar bor</p>
        </div>
        <NuxtLink to="/sklad/transaction">
          <UButton
            label="Berish yoki qaytarish"
            icon="i-lucide-arrow-left-right"
            color="neutral"
            variant="outline"
          />
        </NuxtLink>
      </div>
    </div>

    <SkladTableHolding />
  </div>
</template>