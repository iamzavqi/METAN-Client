<script setup lang="ts">
import { useTransactionStore } from "~/stores/transaction";
import { useWalletStore } from "~/stores/kassa/wallet";

useHead({ title: "Tranzaksiyalar" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});

const transactionStore = useTransactionStore();
const walletStore = useWalletStore();
const { on } = useSocket();

// Boshqa moliyachi kiritgan tranzaksiya jonli qo'shiladi va hamyon qoldiqlari yangilanadi
on("transaction:created", (transaction) => {
  transactionStore.addTransaction(transaction);
  walletStore.getWallets();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Tranzaksiyalar</h1>
        <p class="text-sm text-muted">Hamyonlardagi kirim va chiqimlar</p>
      </div>
      <TransactionModalCreate />
    </div>

    <TransactionTable />
  </div>
</template>