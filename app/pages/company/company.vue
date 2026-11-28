<script setup lang="ts">
useHead({ title: "Kompaniyalar" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold text-highlighted">Kompaniyalar</h1>
        <p class="text-sm text-muted">Tizimdan foydalanadigan korxonalar</p>
      </div>
      <CompanyModalCompany />
    </div>

    <CompanyTableCompany />
  </div>
</template>