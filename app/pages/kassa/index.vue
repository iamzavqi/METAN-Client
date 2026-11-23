<script setup lang="ts">

useHead({ title: "Kassa" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});
</script>

<template>
  <KassaModalWalletCreate class="mb-5"/>
  <KassaTableWallets />
</template>
