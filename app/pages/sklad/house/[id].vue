<script setup lang="ts">
import { formatMoney } from "~/utils/format";
import { useSkladHouseStore } from "~/stores/sklad/sklad.house";

definePageMeta({
  middleware: ["check-user", "check-role"],
});

const route = useRoute();
const skladHouseStore = useSkladHouseStore();

const houseId = computed(() => String(route.params.id));

useHead(() => ({ title: skladHouseStore.house?.name || "Ombor" }));

const loading = ref(true);
const load = async () => {
  loading.value = true;
  try {
    await skladHouseStore.getHouse(houseId.value);
  } finally {
    loading.value = false;
  }
};

onMounted(load);
// Bir ombordan boshqasiga o'tilganda sahifa qayta yaratilmaydi, shuning uchun qayta yuklaymiz
watch(houseId, load);
</script>

<template>
  <div class="space-y-6">
    <!-- Orqaga -->
    <NuxtLink
      to="/sklad/house"
      class="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-highlighted"
    >
      <UIcon name="i-lucide-arrow-left" class="size-4" />
      Omborlar
    </NuxtLink>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-4">
      <USkeleton class="h-28 w-full rounded-2xl" />
      <USkeleton v-for="i in 4" :key="i" class="h-14 w-full rounded-xl" />
    </div>

    <!-- Topilmadi -->
    <div
      v-else-if="!skladHouseStore.house"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <UIcon name="i-lucide-warehouse" class="size-6 text-dimmed" />
      <p class="mt-3 font-medium text-highlighted">Ombor topilmadi</p>
    </div>

    <template v-else>
      <!-- Ombor ma'lumoti -->
      <div
        class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-default bg-default p-5"
      >
        <div class="flex min-w-0 items-center gap-4">
          <div
            class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <UIcon name="i-lucide-warehouse" class="size-6" />
          </div>
          <div class="min-w-0">
            <h1 class="truncate text-xl font-semibold text-highlighted">
              {{ skladHouseStore.house.name }}
            </h1>
            <p v-if="skladHouseStore.house.comment" class="truncate text-sm text-muted">
              {{ skladHouseStore.house.comment }}
            </p>
          </div>
        </div>

        <div class="text-right">
          <p class="text-xs text-muted">Tovar qiymati</p>
          <p class="text-2xl font-bold tracking-tight text-highlighted tabular-nums">
            {{ formatMoney(skladHouseStore.house.totalSum || 0) }}
          </p>
        </div>

        <!-- Mas'ul -->
        <div class="flex w-full items-center justify-between gap-3 border-t border-default pt-4">
          <div class="flex items-center gap-2">
            <template v-if="skladHouseStore.house.responsibleUserId">
              <div
                class="flex size-8 items-center justify-center rounded-full bg-elevated text-xs font-semibold uppercase text-muted"
              >
                {{ skladHouseStore.house.responsibleUserId.fName?.[0]
                }}{{ skladHouseStore.house.responsibleUserId.lName?.[0] }}
              </div>
              <div>
                <p class="text-sm font-medium capitalize text-highlighted">
                  {{ skladHouseStore.house.responsibleUserId.fName }}
                  {{ skladHouseStore.house.responsibleUserId.lName }}
                </p>
                <p class="text-xs text-muted">Mas'ul</p>
              </div>
            </template>
            <span v-else class="flex items-center gap-1.5 text-sm text-warning">
              <UIcon name="i-lucide-user-x" class="size-4" />
              Mas'ul tayinlanmagan
            </span>
          </div>

          <SkladModalHouseResponsible
            :house-id="skladHouseStore.house._id"
            :current-user-id="skladHouseStore.house.responsibleUserId?._id"
          />
        </div>
      </div>

      <!-- Qoldiqlar -->
      <div class="space-y-3">
        <h2 class="font-semibold text-highlighted">Qoldiqlar</h2>
        <SkladTableHouseStock :stocks="skladHouseStore.stocks" />
      </div>
    </template>
  </div>
</template>