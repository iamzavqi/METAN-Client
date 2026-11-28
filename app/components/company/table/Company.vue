<script lang="ts" setup>
import { formatDate } from "~/utils/format";
import { useAuthStore } from "~/stores/auth";

const authStore = useAuthStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await authStore.allCompany();
  } catch {
    // xato toast'ini store o'zi ko'rsatadi
  } finally {
    loading.value = false;
  }
});

const search = ref("");
const filteredCompanies = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return authStore.companies;
  return authStore.companies.filter((c: any) => c.companyName?.toLowerCase().includes(q));
});

const formatPhone = (p?: string) =>
  p?.replace(/^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2 $3 $4") || "";
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Kompaniya nomi"
        class="w-full sm:w-72"
      />
      <p v-if="!loading" class="text-sm text-muted">
        {{ filteredCompanies.length }} ta kompaniya
      </p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 3" :key="i" class="h-14 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!filteredCompanies.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-building" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">
        {{ search ? "Hech narsa topilmadi" : "Hali kompaniya yo'q" }}
      </p>
    </div>

    <!-- Jadval -->
    <div v-else class="overflow-x-auto rounded-2xl border border-default bg-default shadow-xs">
      <table class="w-full text-sm">
        <thead>
          <tr
            class="border-b border-default bg-elevated/40 text-left text-xs font-medium uppercase tracking-wide text-muted"
          >
            <th class="px-4 py-3">Kompaniya</th>
            <th class="px-4 py-3">Telefon</th>
            <th class="px-4 py-3">Holati</th>
            <th class="px-4 py-3">Qo'shilgan</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="c in filteredCompanies"
            :key="c._id"
            class="transition-colors hover:bg-elevated/40"
          >
            <td class="px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div
                  class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold uppercase text-primary"
                >
                  {{ c.companyName?.[0] }}
                </div>
                <span class="font-medium capitalize text-highlighted">{{ c.companyName }}</span>
              </div>
            </td>

            <td class="whitespace-nowrap px-4 py-3.5 tabular-nums">
              <a v-if="c.phone" :href="`tel:${c.phone}`" class="hover:text-primary">
                {{ formatPhone(c.phone) }}
              </a>
              <span v-else class="text-dimmed">—</span>
            </td>

            <td class="px-4 py-3.5">
              <UBadge
                :label="c.activated === false ? 'Bloklangan' : 'Faol'"
                :color="c.activated === false ? 'error' : 'success'"
                variant="subtle"
              />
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