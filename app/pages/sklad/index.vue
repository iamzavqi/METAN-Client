<script setup lang="ts">
useHead({ title: "Sklad" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});

// Sklad bo'limlari. Sahifa tayyor bo'lganda ready: true qilinadi
const sections = [
  {
    title: "Kategoriyalar",
    description: "Mahsulotlar guruhlari",
    to: "/sklad/category",
    icon: "i-lucide-folder",
    ready: true,
  },
  {
    title: "Mahsulotlar",
    description: "Material va inventar ro'yxati",
    to: "/sklad/product",
    icon: "i-lucide-package",
    ready: true,
  },
  {
    title: "Omborlar",
    description: "Omborlar, qoldiqlar va mas'ullar",
    to: "/sklad/house",
    icon: "i-lucide-warehouse",
    ready: true,
  },
  {
    title: "Harakatlar",
    description: "Kirim, chiqim, berish va qaytarish",
    to: "/sklad/transaction",
    icon: "i-lucide-arrow-left-right",
    ready: true,
  },
  {
    title: "Xodimlardagi inventar",
    description: "Kimda qaysi inventar bor",
    to: "/sklad/holding",
    icon: "i-lucide-user-check",
    ready: true,
  },
];
</script>

<template>
  <div class="space-y-6">
    <!-- Sarlavha -->
    <div>
      <h1 class="text-xl font-semibold text-highlighted">Sklad</h1>
      <p class="text-sm text-muted">Ombor, mahsulotlar va ularning harakati</p>
    </div>

    <!-- Bo'limlar -->
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <template v-for="s in sections" :key="s.to">
        <!-- Tayyor bo'lim: bosiladi -->
        <NuxtLink
          v-if="s.ready"
          :to="s.to"
          class="group flex items-center gap-4 rounded-2xl border border-default bg-default p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary"
        >
          <div
            class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white"
          >
            <UIcon :name="s.icon" class="size-5" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">{{ s.title }}</p>
            <p class="truncate text-xs text-muted">{{ s.description }}</p>
          </div>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4 shrink-0 text-dimmed transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          />
        </NuxtLink>

        <!-- Hali tayyor emas: bosilmaydi -->
        <div
          v-else
          class="flex cursor-not-allowed items-center gap-4 rounded-2xl border border-dashed border-default p-4 opacity-60"
          aria-disabled="true"
        >
          <div
            class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-elevated text-dimmed"
          >
            <UIcon :name="s.icon" class="size-5" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">{{ s.title }}</p>
            <p class="truncate text-xs text-muted">{{ s.description }}</p>
          </div>
          <UBadge label="Tez orada" color="neutral" variant="subtle" size="sm" />
        </div>
      </template>
    </div>

    <!-- Asosiy qism: keyinchalik omborlar va qoldiqlar shu yerda bo'ladi -->
  </div>
</template>