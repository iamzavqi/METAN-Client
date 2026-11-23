<script lang="ts" setup>
useHead({ title: "Sotuv" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});
</script>

<template>
  <div class="space-y-6">
    <!-- Sarlavha -->
    <div>
      <h1 class="text-2xl font-semibold tracking-tight text-highlighted">
        Sotuv bo'limi
      </h1>
      <p class="mt-1 text-sm text-muted">
        Kerakli bo'limni tanlang
      </p>
    </div>

    <!-- Kartalar -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <!-- 1. Sotuv -->
      <NuxtLink
        to="/sale/sale"
        class="group relative overflow-hidden rounded-2xl border border-default bg-default p-6 shadow-sm outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <!-- Fondagi yorug'lik -->
        <div
          class="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        ></div>

        <div class="relative flex items-start justify-between gap-4">
          <div
            class="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20"
          >
            <UIcon name="i-lucide-shopping-cart" class="size-6" />
          </div>
          <div
            class="flex size-9 items-center justify-center rounded-full border border-default text-dimmed transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
          >
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 transition-transform duration-300 group-hover:rotate-45"
            />
          </div>
        </div>

        <div class="relative mt-8">
          <h3 class="text-lg font-semibold tracking-tight text-highlighted">
            Sotuv
          </h3>
          <p class="mt-1 text-sm leading-relaxed text-muted">
            Sotuvlarni rasmiylashtirish va tarixini ko'rish
          </p>
        </div>
      </NuxtLink>

      <!-- 2. Firmalar -->
      <NuxtLink
        to="/sale/firm"
        class="group relative overflow-hidden rounded-2xl border border-default bg-default p-6 shadow-sm outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div
          class="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        ></div>

        <div class="relative flex items-start justify-between gap-4">
          <div
            class="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20"
          >
            <UIcon name="i-lucide-building-2" class="size-6" />
          </div>
          <div
            class="flex size-9 items-center justify-center rounded-full border border-default text-dimmed transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
          >
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 transition-transform duration-300 group-hover:rotate-45"
            />
          </div>
        </div>

        <div class="relative mt-8">
          <h3 class="text-lg font-semibold tracking-tight text-highlighted">
            Firmalar
          </h3>
          <p class="mt-1 text-sm leading-relaxed text-muted">
            Mijoz firmalar ro'yxati va ular bilan hisob-kitob
          </p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>