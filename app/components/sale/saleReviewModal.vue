<script lang="ts" setup>
import { formatDate, formatMoney, formatNumber } from "~/utils/format";
import { useSaleStore } from "~/stores/sale/sale";

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<{ sale: any | null }>();

const saleStore = useSaleStore();

// Qaysi tugma bosilgan: shu tugmada spinner aylanadi, ikkalasi ham bloklanadi
const pending = ref<"approve" | "reject" | null>(null);

const review = async (action: "approve" | "reject") => {
  if (!props.sale || pending.value) return;
  pending.value = action;
  const ok = await saleStore.reviewSale(props.sale._id, action);
  pending.value = null;
  if (ok) open.value = false;
};
</script>

<template>
  <UModal
    v-model:open="open"
    title="Sotuv hisobotini tekshirish"
    :description="sale ? formatDate(sale.date) : ''"
    :dismissible="!pending"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <div v-if="sale" class="space-y-4">
        <!-- Jami -->
        <div class="rounded-xl bg-elevated/60 p-4">
          <p class="text-xs text-muted">Jami summa</p>
          <p class="text-2xl font-bold tracking-tight text-highlighted tabular-nums">
            {{ formatMoney(sale.totalAmount) }}
          </p>
          <p class="mt-0.5 text-xs text-muted tabular-nums">
            {{ formatNumber(sale.volume) }} kub × {{ formatNumber(sale.pricePerCube) }} so'm
          </p>
        </div>

        <!-- To'lovlar -->
        <div class="divide-y divide-default rounded-xl border border-default text-sm">
          <div class="flex items-center justify-between px-4 py-2.5">
            <span class="flex items-center gap-2 text-muted">
              <span class="size-2 rounded-full bg-emerald-500" /> Naqd
            </span>
            <span class="font-medium tabular-nums">{{ formatMoney(sale.cash) }}</span>
          </div>
          <div class="flex items-center justify-between px-4 py-2.5">
            <span class="flex items-center gap-2 text-muted">
              <span class="size-2 rounded-full bg-sky-500" /> Terminal
            </span>
            <span class="font-medium tabular-nums">{{ formatMoney(sale.terminal) }}</span>
          </div>
          <div class="flex items-center justify-between px-4 py-2.5">
            <span class="flex items-center gap-2 text-muted">
              <span class="size-2 rounded-full bg-violet-500" /> Perechisleniya
            </span>
            <span class="font-medium tabular-nums">{{ formatMoney(sale.transfer) }}</span>
          </div>

          <!-- Perechisleniya firmalar bo'yicha -->
          <div v-if="sale.transferItems?.length" class="space-y-1.5 bg-elevated/30 px-4 py-3">
            <div
              v-for="(item, i) in sale.transferItems"
              :key="i"
              class="flex items-center justify-between gap-3 text-xs"
            >
              <div class="min-w-0">
                <p class="truncate font-medium text-highlighted">
                  {{ item.firmId?.firmName || "Firma topilmadi" }}
                </p>
                <p class="text-dimmed tabular-nums">
                  {{ formatNumber(item.volume) }} kub
                  <span v-if="item.firmId?.inn"> · INN {{ item.firmId.inn }}</span>
                </p>
              </div>
              <span class="shrink-0 font-medium tabular-nums text-muted">
                {{ formatMoney(item.amount) }}
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between px-4 py-2.5">
            <span class="text-muted">Farq</span>
            <span
              class="font-semibold tabular-nums"
              :class="sale.difference > 0 ? 'text-success' : 'text-dimmed'"
            >
              {{ sale.difference > 0 ? "+" : "" }}{{ formatMoney(sale.difference) }}
            </span>
          </div>
        </div>

        <!-- Kassir -->
        <div class="flex items-center gap-2 text-sm">
          <div
            class="flex size-7 items-center justify-center rounded-full bg-elevated text-[11px] font-semibold uppercase text-muted"
          >
            {{ sale.userId?.fName?.[0] }}{{ sale.userId?.lName?.[0] }}
          </div>
          <span class="capitalize text-muted">
            Kiritdi: {{ sale.userId?.fName }} {{ sale.userId?.lName }}
          </span>
        </div>

        <!-- Izoh -->
        <p v-if="sale.comment" class="rounded-lg bg-elevated/60 px-3 py-2 text-sm text-muted">
          {{ sale.comment }}
        </p>
      </div>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Yopish"
        color="neutral"
        variant="ghost"
        :disabled="!!pending"
        @click="close"
      />
      <UButton
        label="Rad etish"
        color="error"
        variant="soft"
        icon="i-lucide-x"
        :loading="pending === 'reject'"
        :disabled="!!pending"
        @click="review('reject')"
      />
      <UButton
        label="Tasdiqlash"
        color="success"
        icon="i-lucide-check"
        :loading="pending === 'approve'"
        :disabled="!!pending"
        @click="review('approve')"
      />
    </template>
  </UModal>
</template>