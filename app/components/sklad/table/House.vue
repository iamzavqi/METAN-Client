<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { formatMoney } from "~/utils/format";
import { useSkladHouseStore } from "~/stores/sklad/sklad.house";

const skladHouseStore = useSkladHouseStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await skladHouseStore.getHouses();
  } finally {
    loading.value = false;
  }
});

const totalValue = computed(() =>
  skladHouseStore.houses.reduce((sum, h) => sum + (h.totalSum || 0), 0),
);
</script>

<template>
  <div class="space-y-4">
    <!-- Yuklanmoqda -->
    <div v-if="loading" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <USkeleton v-for="i in 3" :key="i" class="h-40 w-full rounded-2xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!skladHouseStore.houses.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-warehouse" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Hali ombor yo'q</p>
      <p class="mt-1 text-sm text-muted">Mahsulotlar saqlanadigan joyni qo'shing</p>
    </div>

    <template v-else>
      <!-- Jami -->
      <div
        class="flex items-center justify-between rounded-2xl border border-default bg-default px-5 py-4"
      >
        <div>
          <p class="text-xs text-muted">Barcha omborlardagi tovar qiymati</p>
          <p class="text-2xl font-bold tracking-tight text-highlighted tabular-nums">
            {{ formatMoney(totalValue) }}
          </p>
        </div>
        <div class="text-right">
          <p class="text-xs text-muted">Omborlar</p>
          <p class="text-lg font-semibold text-highlighted">
            {{ skladHouseStore.houses.length }} ta
          </p>
        </div>
      </div>

      <!-- Kartochkalar -->
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <NuxtLink
          v-for="h in skladHouseStore.houses"
          :key="h._id"
          :to="`/sklad/house/${h._id}`"
          class="group flex flex-col justify-between gap-5 rounded-2xl border border-default bg-default p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <!-- Tepa: nom va izoh -->
          <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 items-center gap-3">
              <div
                class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white"
              >
                <UIcon name="i-lucide-warehouse" class="size-5" />
              </div>
              <div class="min-w-0">
                <p class="truncate font-semibold text-highlighted">{{ h.name }}</p>
                <p class="truncate text-xs text-muted">{{ h.comment || "Izoh yo'q" }}</p>
              </div>
            </div>
            <UIcon
              name="i-lucide-chevron-right"
              class="size-4 shrink-0 text-dimmed transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </div>

          <!-- Qiymat -->
          <div>
            <p class="text-[11px] text-muted">Tovar qiymati</p>
            <p class="text-xl font-bold tracking-tight text-highlighted tabular-nums">
              {{ formatMoney(h.totalSum || 0) }}
            </p>
          </div>

          <!-- Mas'ul -->
          <div class="flex items-center gap-2 border-t border-default pt-3">
            <template v-if="h.responsibleUserId">
              <div
                class="flex size-7 items-center justify-center rounded-full bg-elevated text-[11px] font-semibold uppercase text-muted"
              >
                {{ h.responsibleUserId.fName?.[0] }}{{ h.responsibleUserId.lName?.[0] }}
              </div>
              <span class="text-sm capitalize text-muted">
                {{ h.responsibleUserId.fName }} {{ h.responsibleUserId.lName?.[0] }}.
              </span>
            </template>
            <span v-else class="flex items-center gap-1.5 text-xs text-warning">
              <UIcon name="i-lucide-user-x" class="size-4" />
              Mas'ul tayinlanmagan
            </span>
          </div>
        </NuxtLink>
      </div>
    </template>
  </div>
</template>