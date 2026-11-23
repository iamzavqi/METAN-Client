<script setup lang="ts">
useHead({ title: "Bank" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Bank vipiska</h1>
        <p class="text-sm text-muted">Bank aylanmalarini yuklash va ko'rish</p>
      </div>
      <BankModalUpload />
    </div>

    <BankTableTransactions />
  </div>
</template>