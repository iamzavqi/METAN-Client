<script setup lang="ts">
import { onMounted } from "vue";
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { useSaleStore } from "~/stores/sale/sale";
import { useFirmStore } from "~/stores/sale/firm";

const firmStore = useFirmStore();
const saleStore = useSaleStore();
const toast = useToast();

const open = ref(false);
const isLoading = ref(false);

// ---------- Sana ----------
const tz = getLocalTimeZone();
const maxDate = today(tz); // kelajak sanani tanlab bo'lmaydi
const date = shallowRef<CalendarDate>(today(tz));

const months = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

// 19-noyabr, 2026
const formatDate = (d: CalendarDate) =>
  `${d.day}-${months[d.month - 1]}, ${d.year}`;

const dateLabel = computed(() => {
  const t = today(tz);
  if (date.value.compare(t) === 0) return `Bugun, ${formatDate(date.value)}`;
  if (date.value.compare(t.subtract({ days: 1 })) === 0)
    return `Kecha, ${formatDate(date.value)}`;
  return formatDate(date.value);
});

// ---------- Forma ----------
type TransferRow = { firmId: string | undefined; volume: number | null };

const form = reactive({
  volume: null as number | null,
  pricePerCube: null as number | null,
  cash: null as number | null,
  terminal: null as number | null,
  comment: "",
  transferItems: [] as TransferRow[],
});

// ---------- Perechisleniya: firmalar ----------
const firmOptions = computed(() =>
  firmStore.firms.map((f: any) => ({
    label: f.firmName,
    value: f._id,
    description: f.inn || undefined,
  })),
);

// Bitta firma ikki marta tanlanmasin: boshqa qatorlarda tanlanganlarni chiqarib tashlaymiz
const firmItemsFor = (index: number) => {
  const taken = new Set(
    form.transferItems
      .filter((_, i) => i !== index)
      .map((r) => r.firmId)
      .filter(Boolean),
  );
  return firmOptions.value.filter((o) => !taken.has(o.value));
};

const addRow = () => {
  form.transferItems.push({ firmId: undefined, volume: null });
};

const removeRow = (index: number) => {
  form.transferItems.splice(index, 1);
};

// Qatorning summasi: kub × 1 kub narxi
const rowAmount = (row: TransferRow) =>
  Math.round((row.volume || 0) * (form.pricePerCube || 0));

const transferVolume = computed(() =>
  form.transferItems.reduce((sum, r) => sum + (r.volume || 0), 0),
);
const transferTotal = computed(() =>
  form.transferItems.reduce((sum, r) => sum + rowAmount(r), 0),
);

// ---------- Hisob-kitob (faqat ko'rsatish uchun, haqiqiy hisobni server qiladi) ----------
const totalAmount = computed(() =>
  Math.round((form.volume || 0) * (form.pricePerCube || 0)),
);
const received = computed(
  () => (form.cash || 0) + (form.terminal || 0) + transferTotal.value,
);
const difference = computed(() => received.value - totalAmount.value);

const money = (n: number) =>
  new Intl.NumberFormat("ru-RU").format(n) + " so'm";
const num = (n: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n);

const resetForm = () => {
  date.value = today(tz);
  Object.assign(form, {
    volume: null,
    pricePerCube: null,
    cash: null,
    terminal: null,
    comment: "",
    transferItems: [],
  });
};

const showError = (title: string, description?: string) =>
  toast.add({ title, description, color: "error", icon: "clarity:error-solid" });

const submit = async () => {
  // 1. Majburiy maydonlar
  if (!form.volume || !form.pricePerCube) {
    showError("Ma'lumot to'liq emas", "Sotilgan kub va 1 kub narxini kiriting");
    return;
  }

  // 2. Perechisleniya qatorlari to'liq bo'lsin
  const badRow = form.transferItems.findIndex((r) => !r.firmId || !r.volume || r.volume <= 0);
  if (badRow !== -1) {
    showError("Perechisleniya to'liq emas", `${badRow + 1}-qatorda firma yoki kub kiritilmagan`);
    return;
  }

  // 3. Firmalarga berilgan gaz jami sotilgan gazdan oshmasin
  if (transferVolume.value > form.volume) {
    showError(
      "Kub ko'p kiritilgan",
      `Firmalarga ${num(transferVolume.value)} kub yozilgan, jami sotilgan ${num(form.volume)} kub`,
    );
    return;
  }

  // 4. Pul kam bo'lmasin (ko'p bo'lsa mayli)
  if (difference.value < 0) {
    showError("Pul kam", `Yana ${money(-difference.value)} yetishmayapti`);
    return;
  }

  // 5. Backendga ketadigan ma'lumot. Summalarni server o'zi hisoblaydi
  const payload = {
    date: date.value.toDate("UTC").toISOString(), // "2026-11-19T00:00:00.000Z"
    volume: form.volume,
    pricePerCube: form.pricePerCube,
    cash: form.cash || 0,
    terminal: form.terminal || 0,
    transferItems: form.transferItems.map((r) => ({
      firmId: r.firmId!,
      volume: r.volume!,
    })),
    comment: form.comment.trim() || undefined,
  };

  isLoading.value = true;
  const ok = await saleStore.createSale(payload);
  isLoading.value = false;

  if (ok) {
    open.value = false;
    resetForm();
  }
};

onMounted(async () => {
  await firmStore.getFirms();
});
</script>

<template>
  <UModal
    fullscreen
    v-model:open="open"
    title="Sotuv hisoboti"
    description="Smena yakunidagi ma'lumotlarni kiriting"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Yangi hisobot" icon="i-lucide-plus" />

    <template #body>
      <form
        id="sale-form"
        class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_1.2fr]"
        @submit.prevent="submit"
      >
        <!-- ================= Chap: asosiy ma'lumotlar ================= -->
        <div class="space-y-4">
          <!-- Sana -->
          <UFormField label="Smena sanasi" required>
            <UPopover>
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-calendar"
                trailing-icon="i-lucide-chevron-down"
                class="w-full justify-between"
              >
                {{ dateLabel }}
              </UButton>
              <template #content>
                <UCalendar
                  v-model="date"
                  :max-value="maxDate"
                  :week-starts-on="1"
                  prevent-deselect
                  class="p-2"
                />
              </template>
            </UPopover>
          </UFormField>

          <!-- Sotuv -->
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Sotilgan (kub)" required>
              <UInput
                v-model.number="form.volume"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                class="w-full"
              />
            </UFormField>
            <UFormField label="1 kub narxi" required>
              <UInput
                v-model.number="form.pricePerCube"
                type="number"
                min="0"
                placeholder="0"
                class="w-full"
              />
            </UFormField>
          </div>

          <!-- Olingan pul -->
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Naqd">
              <UInput
                v-model.number="form.cash"
                type="number"
                min="0"
                placeholder="0"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Terminal">
              <UInput
                v-model.number="form.terminal"
                type="number"
                min="0"
                placeholder="0"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField label="Izoh">
            <UTextarea v-model="form.comment" :rows="2" class="w-full" />
          </UFormField>

          <!-- Hisob-kitob -->
          <div
            class="space-y-1.5 rounded-xl border border-default bg-elevated/50 p-4 text-sm"
          >
            <div class="flex justify-between">
              <span class="text-muted">Jami summa</span>
              <span class="font-medium tabular-nums">{{ money(totalAmount) }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-dimmed">Naqd</span>
              <span class="tabular-nums text-muted">{{ money(form.cash || 0) }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-dimmed">Terminal</span>
              <span class="tabular-nums text-muted">{{ money(form.terminal || 0) }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-dimmed">Perechisleniya</span>
              <span class="tabular-nums text-muted">{{ money(transferTotal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted">Olingan pul</span>
              <span class="font-medium tabular-nums">{{ money(received) }}</span>
            </div>
            <div class="flex justify-between border-t border-default pt-1.5">
              <span class="text-muted">Farq</span>
              <span
                class="font-semibold tabular-nums"
                :class="
                  difference > 0
                    ? 'text-success'
                    : difference < 0
                      ? 'text-error'
                      : ''
                "
              >
                {{ difference > 0 ? "+" : "" }}{{ money(difference) }}
              </span>
            </div>
          </div>
        </div>

        <!-- ================= O'ng: perechisleniya ================= -->
        <div class="rounded-xl border border-default">
          <!-- Sarlavha -->
          <div
            class="flex items-center justify-between gap-3 border-b border-default px-4 py-3"
          >
            <div>
              <p class="font-semibold text-highlighted">Perechisleniya</p>
              <p class="text-xs text-muted">Qaysi firma qancha gaz olgan</p>
            </div>
            <UButton
              label="Firma qo'shish"
              icon="i-lucide-plus"
              size="sm"
              variant="soft"
              :disabled="form.transferItems.length >= firmOptions.length"
              @click="addRow"
            />
          </div>

          <!-- Bo'sh holat -->
          <div
            v-if="!form.transferItems.length"
            class="flex flex-col items-center justify-center px-4 py-10 text-center"
          >
            <UIcon name="i-lucide-building-2" class="size-6 text-dimmed" />
            <p class="mt-2 text-sm text-muted">Perechisleniya yo'q</p>
            <p class="text-xs text-dimmed">
              Firma gaz olgan bo'lsa, "Firma qo'shish" ni bosing
            </p>
          </div>

          <!-- Qatorlar -->
          <div v-else class="divide-y divide-default">
            <div
              v-for="(row, i) in form.transferItems"
              :key="i"
              class="grid grid-cols-[1fr_auto] gap-3 px-4 py-3 sm:grid-cols-[1fr_8rem_9rem_auto] sm:items-end"
            >
              <UFormField :label="i === 0 ? 'Firma' : undefined" class="col-span-2 sm:col-span-1">
                <USelectMenu
                  v-model="row.firmId"
                  :items="firmItemsFor(i)"
                  value-key="value"
                  :filter-fields="['label', 'description']"
                  placeholder="Firmani tanlang"
                  class="w-full"
                />
              </UFormField>

              <UFormField :label="i === 0 ? 'Kub' : undefined">
                <UInput
                  v-model.number="row.volume"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  class="w-full"
                />
              </UFormField>

              <div class="flex h-8 items-center justify-end text-sm font-medium tabular-nums text-highlighted sm:justify-start">
                {{ money(rowAmount(row)) }}
              </div>

              <UButton
                icon="i-lucide-trash-2"
                color="error"
                variant="ghost"
                aria-label="Qatorni o'chirish"
                class="self-end"
                @click="removeRow(i)"
              />
            </div>
          </div>

          <!-- Jami -->
          <div
            v-if="form.transferItems.length"
            class="flex items-center justify-between gap-3 border-t border-default bg-elevated/40 px-4 py-3 text-sm"
          >
            <span class="text-muted">
              Jami:
              <span
                class="font-medium tabular-nums"
                :class="transferVolume > (form.volume || 0) ? 'text-error' : 'text-highlighted'"
              >
                {{ num(transferVolume) }} kub
              </span>
              <span class="text-dimmed"> / {{ num(form.volume || 0) }} kub</span>
            </span>
            <span class="font-semibold tabular-nums text-highlighted">
              {{ money(transferTotal) }}
            </span>
          </div>
        </div>
      </form>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Bekor qilish"
        color="neutral"
        variant="outline"
        :disabled="isLoading"
        @click="close"
      />
      <UButton
        type="submit"
        form="sale-form"
        label="Saqlash"
        :loading="isLoading"
      />
    </template>
  </UModal>
</template>