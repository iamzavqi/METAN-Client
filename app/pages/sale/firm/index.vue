<script lang="ts" setup>
useHead({ title: "Firmalar" });
definePageMeta({
  middleware: ["check-user", "check-role"],
});

import { useFirmStore } from "~/stores/sale/firm";
const firmStore = useFirmStore();

const { on } = useSocket();
on("firm:created", (data) => {
  firmStore.addFirm(data);
	console.log(data)
});
</script>

<template>
  <div>firmalar</div>
  <SaleFirmModalFirmCreate />
	<SaleFirmTableFirm />
</template>
