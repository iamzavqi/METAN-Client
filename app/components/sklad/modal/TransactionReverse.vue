<script setup lang="ts">
import { formatDate, formatMoney, formatNumber } from "~/utils/format";
import { skladTypeMeta } from "~/utils/skladLabels";
import { useSkladTransactionStore } from "~/stores/sklad/sklad.transaction";
import type { SkladTransaction } from "~/types/store/sklad.type";

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<{ transaction: SkladTransaction | null }>();

const toast = useToast();
const transactionStore = useSkladTransactionStore();

const isLoading = ref(false);
const reason = ref("");

watch(open, (v) => {
  if (v) reason.value = "";
});

const submit = async () => {
  if (!props.transaction) return;
  if (!reason.value.trim()) {
    toast.add({
      title: "Sabab kiritilmagan",
      description: "Nega bekor qilinayotganini yozing",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  isLoading.value = true;
  const ok = await transactionStore.reverseTransaction(props.transaction._id, reason.value.trim());
  isLoading.value = false;

  if (ok) open.value = false;
};
</script>

<template>
  <UModal
    v-model:open="open"
    title="Harakatni bekor qilish"
    description="Harakat o'chirilmaydi: unga teskari yozuv qo'shiladi va tarix saqlanadi"
    :dismissible="!isLoading"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <div v-if="transaction" class="space-y-4">
        <!-- Bekor qilinadigan harakat -->
        <div class="rounded-xl border border-default bg-elevated/50 p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <UBadge
                :label="skladTypeMeta[transaction.type].label"
                :color="skladTypeMeta[transaction.type].color"
                :icon="skladTypeMeta[transaction.type].icon"
                variant="subtle"
                size="sm"
              />
              <p class="mt-2 truncate font-semibold text-highlighted">
                {{ transaction.skladProductId?.name }}
              </p>
              <p class="text-xs text-muted">
                {{ formatDate(transaction.date) }} · {{ transaction.skladHouseId?.name }}
              </p>
            </div>
            <div class="shrink-0 text-right tabular-nums">
              <p class="font-semibold text-highlighted">
                {{ formatNumber(transaction.amount) }} {{ transaction.skladProductId?.unit }}
              </p>
              <p class="text-xs text-muted">{{ formatMoney(transaction.totalSum) }}</p>
            </div>
          </div>
        </div>

        <!-- Sabab -->
        <UFormField label="Bekor qilish sababi" required>
          <UTextarea
            v-model="reason"
            :rows="3"
            placeholder="Masalan: 20 o'rniga 200 deb kiritilgan"
            class="w-full"
          />
        </UFormField>

        <p class="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning">
          <UIcon name="i-lucide-info" class="mt-0.5 size-4 shrink-0" />
          Bekor qilingach, to'g'ri harakatni qaytadan kiriting.
        </p>
      </div>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Yopish"
        color="neutral"
        variant="outline"
        :disabled="isLoading"
        @click="close"
      />
      <UButton
        label="Bekor qilish"
        color="error"
        icon="i-lucide-rotate-ccw"
        :loading="isLoading"
        @click="submit"
      />
    </template>
  </UModal>
</template>