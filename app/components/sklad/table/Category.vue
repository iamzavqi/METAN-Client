<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { formatDate } from "~/utils/format";
import { useSkladCategoryStore } from "~/stores/sklad/sklad.category";

const skladCategoryStore = useSkladCategoryStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await skladCategoryStore.getCategories();
  } finally {
    loading.value = false;
  }
});

// ---------- Qidiruv ----------
const search = ref("");

const filteredCategories = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return skladCategoryStore.categories;
  return skladCategoryStore.categories.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q),
  );
});
</script>

<template>
  <div class="space-y-4">
    <!-- Qidiruv -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Kategoriya nomi bo'yicha qidirish"
        class="w-full sm:w-80"
      />
      <p v-if="!loading" class="text-sm text-muted">
        {{ filteredCategories.length }} ta kategoriya
      </p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 4" :key="i" class="h-14 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!skladCategoryStore.categories.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-folder" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Hali kategoriya yo'q</p>
      <p class="mt-1 text-sm text-muted">
        Masalan: ehtiyot qismlar, moylar, asboblar
      </p>
    </div>

    <!-- Qidiruv natijasi bo'sh -->
    <div
      v-else-if="!filteredCategories.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-12 text-center"
    >
      <UIcon name="i-lucide-search-x" class="size-6 text-dimmed" />
      <p class="mt-3 font-medium text-highlighted">Hech narsa topilmadi</p>
      <p class="mt-1 text-sm text-muted">"{{ search }}" bo'yicha kategoriya yo'q</p>
    </div>

    <!-- Jadval -->
    <div
      v-else
      class="overflow-x-auto rounded-2xl border border-default bg-default shadow-xs"
    >
      <table class="w-full text-sm">
        <thead>
          <tr
            class="border-b border-default bg-elevated/40 text-left text-xs font-medium uppercase tracking-wide text-muted"
          >
            <th class="px-4 py-3">Kategoriya</th>
            <th class="px-4 py-3">Izoh</th>
            <th class="px-4 py-3">Qo'shilgan</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="c in filteredCategories"
            :key="c._id"
            class="transition-colors hover:bg-elevated/40"
          >
            <td class="px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <UIcon name="i-lucide-folder" class="size-4" />
                </div>
                <span class="font-medium text-highlighted">{{ c.name }}</span>
              </div>
            </td>

            <td class="max-w-96 px-4 py-3.5">
              <p v-if="c.description" class="line-clamp-2 text-xs text-muted">
                {{ c.description }}
              </p>
              <span v-else class="text-xs text-dimmed">—</span>
            </td>

            <td class="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
              {{ formatDate(c.createdAt) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>