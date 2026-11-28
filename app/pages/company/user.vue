<script setup lang="ts">
useHead({ title: "Xodimlar" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Xodimlar</h1>
        <p class="text-sm text-muted">Tizim foydalanuvchilari va ularning faolligi</p>
      </div>
      <CompanyModalUser />
    </div>

    <CompanyTableUser />
  </div>
</template>