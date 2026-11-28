<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { formatDate } from "~/utils/format";
import { useSkladProductStore } from "~/stores/sklad/sklad.product";
import { useSkladCategoryStore } from "~/stores/sklad/sklad.category";

const skladProductStore = useSkladProductStore();
const skladCategoryStore = useSkladCategoryStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await Promise.all([skladProductStore.getProducts(), skladCategoryStore.getCategories()]);
  } finally {
    loading.value = false;
  }
});

// ---------- Filtrlar ----------
const search = ref("");
const categoryFilter = ref<string>("all");
const typeFilter = ref<string>("all");

const categoryOptions = computed(() => [
  { label: "Barcha kategoriyalar", value: "all" },
  ...skladCategoryStore.categories.map((c) => ({ label: c.name, value: c._id })),
]);

const typeOptions = [
  { label: "Barcha turlar", value: "all" },
  { label: "Material", value: "material" },
  { label: "Inventar", value: "inventory" },
];

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase();

  return skladProductStore.products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (categoryFilter.value !== "all" && p.skladCategoryId?._id !== categoryFilter.value) {
      return false;
    }
    if (typeFilter.value !== "all" && p.type !== typeFilter.value) return false;
    return true;
  });
});

const unitLabel: Record<string, string> = {
  dona: "dona",
  kg: "kg",
  kub: "kub",
  metr: "metr",
};
</script>

<template>
  <div class="space-y-4">
    <!-- Filtrlar -->
    <div class="flex flex-wrap items-center gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Mahsulot nomi bo'yicha qidirish"
        class="w-full sm:w-72"
      />
      <USelect v-model="categoryFilter" :items="categoryOptions" class="w-full sm:w-52" />
      <USelect v-model="typeFilter" :items="typeOptions" class="w-full sm:w-40" />
      <p v-if="!loading" class="ml-auto text-sm text-muted">
        {{ filteredProducts.length }} ta mahsulot
      </p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 5" :key="i" class="h-14 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!skladProductStore.products.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-package" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Hali mahsulot yo'q</p>
      <p class="mt-1 text-sm text-muted">
        Omborda saqlanadigan material va inventarlarni qo'shing
      </p>
    </div>

    <!-- Filtr natijasi bo'sh -->
    <div
      v-else-if="!filteredProducts.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-12 text-center"
    >
      <UIcon name="i-lucide-search-x" class="size-6 text-dimmed" />
      <p class="mt-3 font-medium text-highlighted">Hech narsa topilmadi</p>
      <p class="mt-1 text-sm text-muted">Qidiruv yoki filtrlarni o'zgartiring</p>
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
            <th class="px-4 py-3">Mahsulot</th>
            <th class="px-4 py-3">Kategoriya</th>
            <th class="px-4 py-3">Birlik</th>
            <th class="px-4 py-3">Turi</th>
            <th class="px-4 py-3">Qo'shilgan</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="p in filteredProducts"
            :key="p._id"
            class="transition-colors hover:bg-elevated/40"
          >
            <!-- Mahsulot -->
            <td class="px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex size-9 shrink-0 items-center justify-center rounded-lg"
                  :class="
                    p.type === 'material'
                      ? 'bg-sky-500/10 text-sky-500'
                      : 'bg-amber-500/10 text-amber-500'
                  "
                >
                  <UIcon
                    :name="p.type === 'material' ? 'i-lucide-droplet' : 'i-lucide-wrench'"
                    class="size-4"
                  />
                </div>
                <span class="font-medium text-highlighted">{{ p.name }}</span>
              </div>
            </td>

            <!-- Kategoriya -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <span v-if="p.skladCategoryId" class="text-default">
                {{ p.skladCategoryId.name }}
              </span>
              <span v-else class="text-xs text-dimmed">—</span>
            </td>

            <!-- Birlik -->
            <td class="whitespace-nowrap px-4 py-3.5 text-muted">
              {{ unitLabel[p.unit] || p.unit }}
            </td>

            <!-- Turi -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <UBadge
                :label="p.type === 'material' ? 'Material' : 'Inventar'"
                :color="p.type === 'material' ? 'info' : 'warning'"
                variant="subtle"
              />
            </td>

            <!-- Qo'shilgan -->
            <td class="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
              {{ formatDate(p.createdAt) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>