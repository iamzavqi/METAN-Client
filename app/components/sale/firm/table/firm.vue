<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { formatDate, formatMoney } from "~/utils/format";
import { useFirmStore } from "~/stores/sale/firm";

const firmStore = useFirmStore();

const loading = ref(true);
onMounted(async () => {
  try {
    await firmStore.getFirms();
  } finally {
    loading.value = false;
  }
});

// ---------- Qidiruv ----------
const search = ref("");

const filteredFirms = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return firmStore.firms;
  const digits = q.replace(/\D/g, "");

  return firmStore.firms.filter(
    (f: any) =>
      f.firmName?.toLowerCase().includes(q) ||
      (digits && f.inn?.includes(digits)) ||
      (digits && f.phone?.replace(/\D/g, "").includes(digits)),
  );
});

// ---------- Formatlash ----------
// +998935556666 → +998 93 555 66 66
const formatPhone = (p: string) =>
  p?.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2 $3 $4") || "";

// 300300300 → 300 300 300
const formatInn = (inn: string) => inn?.replace(/(\d{3})(?=\d)/g, "$1 ") || "";

// Firma nomidan bosh harflar: "Lalo anim" → "LA"
const initials = (name: string) =>
  name
    ?.split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";
</script>

<template>
  <div class="space-y-4">
    <!-- ================= Qidiruv ================= -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Nomi, INN yoki telefon bo'yicha qidirish"
        class="w-full sm:w-80"
      />
      <p v-if="!loading" class="text-sm text-muted">
        {{ filteredFirms.length }} ta firma
      </p>
    </div>

    <!-- ================= Yuklanmoqda ================= -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 4" :key="i" class="h-16 w-full rounded-xl" />
    </div>

    <!-- ================= Bo'sh holat ================= -->
    <div
      v-else-if="!firmStore.firms.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon name="i-lucide-building-2" class="size-6 text-dimmed" />
      </div>
      <p class="mt-4 font-medium text-highlighted">Hali firma qo'shilmagan</p>
      <p class="mt-1 text-sm text-muted">Gaz oladigan mijoz firmalarni qo'shing</p>
    </div>

    <!-- ================= Qidiruv natijasi bo'sh ================= -->
    <div
      v-else-if="!filteredFirms.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-12 text-center"
    >
      <UIcon name="i-lucide-search-x" class="size-6 text-dimmed" />
      <p class="mt-3 font-medium text-highlighted">Hech narsa topilmadi</p>
      <p class="mt-1 text-sm text-muted">"{{ search }}" bo'yicha firma yo'q</p>
    </div>

    <template v-else>
      <!-- ================= Telefon: kartochkalar ================= -->
      <div class="space-y-3 md:hidden">
        <div
          v-for="f in filteredFirms"
          :key="f._id"
          class="rounded-2xl border border-default bg-default p-4 shadow-xs"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 items-center gap-3">
              <div
                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary"
              >
                {{ initials(f.firmName) }}
              </div>
              <div class="min-w-0">
                <p class="truncate font-semibold text-highlighted">{{ f.firmName }}</p>
                <p class="text-xs text-muted">{{ formatDate(f.createdAt) }} dan beri</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-[11px] text-muted">Balans</p>
              <p
                class="font-semibold tabular-nums"
                :class="f.balance < 0 ? 'text-error' : f.balance > 0 ? 'text-success' : 'text-highlighted'"
              >
                {{ formatMoney(f.balance || 0) }}
              </p>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-3 border-t border-default pt-3 text-sm">
            <div>
              <p class="text-[11px] text-muted">INN</p>
              <p v-if="f.inn" class="font-mono tabular-nums">{{ formatInn(f.inn) }}</p>
              <p v-else class="text-dimmed">—</p>
            </div>
            <div>
              <p class="text-[11px] text-muted">Telefon</p>
              <a
                v-if="f.phone"
                :href="`tel:${f.phone}`"
                class="tabular-nums text-primary hover:underline"
              >
                {{ formatPhone(f.phone) }}
              </a>
              <p v-else class="text-dimmed">—</p>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= Kompyuter: jadval ================= -->
      <div
        class="hidden overflow-x-auto rounded-2xl border border-default bg-default shadow-xs md:block"
      >
        <table class="w-full text-sm">
          <thead>
            <tr
              class="border-b border-default bg-elevated/40 text-left text-xs font-medium uppercase tracking-wide text-muted"
            >
              <th class="px-4 py-3">Firma</th>
              <th class="px-4 py-3">INN</th>
              <th class="px-4 py-3">Telefon</th>
              <th class="px-4 py-3 text-right">Balans</th>
              <th class="px-4 py-3">Qo'shgan</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-default">
            <tr
              v-for="f in filteredFirms"
              :key="f._id"
              class="transition-colors hover:bg-elevated/40"
            >
              <!-- Firma -->
              <td class="px-4 py-3.5">
                <div class="flex items-center gap-3">
                  <div
                    class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary"
                  >
                    {{ initials(f.firmName) }}
                  </div>
                  <span class="font-medium text-highlighted">{{ f.firmName }}</span>
                </div>
              </td>

              <!-- INN -->
              <td class="whitespace-nowrap px-4 py-3.5 font-mono tabular-nums">
                <span v-if="f.inn">{{ formatInn(f.inn) }}</span>
                <span v-else class="text-dimmed">—</span>
              </td>

              <!-- Telefon -->
              <td class="whitespace-nowrap px-4 py-3.5 tabular-nums">
                <a
                  v-if="f.phone"
                  :href="`tel:${f.phone}`"
                  class="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <UIcon name="i-lucide-phone" class="size-3.5 text-dimmed" />
                  {{ formatPhone(f.phone) }}
                </a>
                <span v-else class="text-dimmed">—</span>
              </td>

              <!-- Balans -->
              <td
                class="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums"
                :class="f.balance < 0 ? 'text-error' : f.balance > 0 ? 'text-success' : 'text-highlighted'"
              >
                {{ formatMoney(f.balance || 0) }}
              </td>

              <!-- Qo'shgan -->
              <td class="whitespace-nowrap px-4 py-3.5">
                <p class="capitalize">
                  {{ f.userId?.fName }} {{ f.userId?.lName?.[0] }}.
                </p>
                <p class="text-xs text-muted">{{ formatDate(f.createdAt) }}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>