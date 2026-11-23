<script setup lang="ts">
import { useBankStore } from "~/stores/bank/bank";

const toast = useToast();
const bankStore = useBankStore();

const open = ref(false);
const file = ref<File | null>(null);
const isDragging = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

// 1536 → "1.5 KB"
const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

// Faylni tekshirib, tanlangan deb belgilaydi
const selectFile = (f: File | undefined) => {
  if (!f) return;

  if (!f.name.toLowerCase().endsWith(".txt")) {
    toast.add({
      title: "Noto'g'ri fayl",
      description: "Faqat .txt formatidagi vipiska qabul qilinadi",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }
  if (f.size === 0) {
    toast.add({
      title: "Fayl bo'sh",
      description: "Tanlangan faylda ma'lumot yo'q",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }
  if (f.size > MAX_SIZE) {
    toast.add({
      title: "Fayl juda katta",
      description: "Fayl hajmi 5 MB dan oshmasligi kerak",
      color: "error",
      icon: "clarity:error-solid",
    });
    return;
  }

  file.value = f;
};

const onInputChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  selectFile(input.files?.[0]);
  input.value = ""; // shu faylni qayta tanlash mumkin bo'lsin
};

const onDrop = (e: DragEvent) => {
  isDragging.value = false;
  selectFile(e.dataTransfer?.files?.[0]);
};

const removeFile = () => {
  file.value = null;
};

const submit = async () => {
  if (!file.value) return;
  const ok = await bankStore.uploadStatement(file.value);
  if (ok) {
    open.value = false;
    file.value = null;
  }
};

// Modal yopilganda tanlangan fayl tozalanadi
watch(open, (v) => {
  if (!v) file.value = null;
});
</script>

<template>
  <UModal
    v-model:open="open"
    title="Bank vipiskasini yuklash"
    description="Bankdan olingan aylanma (.txt) faylini tanlang"
    :dismissible="!bankStore.uploading"
    :ui="{ footer: 'justify-end' }"
  >
    <UButton label="Vipiska yuklash" icon="i-lucide-upload" />

    <template #body>
      <!-- Yashirin input: maydon bosilganda ochiladi -->
      <input
        ref="inputRef"
        type="file"
        accept=".txt,text/plain"
        class="hidden"
        @change="onInputChange"
      />

      <!-- Fayl tanlanmagan -->
      <button
        v-if="!file"
        type="button"
        class="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors"
        :class="
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-default hover:border-primary/50 hover:bg-elevated/50'
        "
        @click="inputRef?.click()"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="onDrop"
      >
        <div
          class="flex size-12 items-center justify-center rounded-xl transition-colors"
          :class="isDragging ? 'bg-primary text-white' : 'bg-primary/10 text-primary'"
        >
          <UIcon name="i-lucide-file-up" class="size-6" />
        </div>
        <p class="mt-4 font-medium text-highlighted">
          {{ isDragging ? "Faylni shu yerga tashlang" : "Faylni tanlang" }}
        </p>
        <p class="mt-1 text-sm text-muted">
          yoki shu yerga sudrab olib keling
        </p>
        <p class="mt-3 text-xs text-dimmed">Faqat .txt · 5 MB gacha</p>
      </button>

      <!-- Fayl tanlangan -->
      <div
        v-else
        class="flex items-center gap-3 rounded-2xl border border-default bg-elevated/40 p-4"
      >
        <div
          class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
        >
          <UIcon name="i-lucide-file-text" class="size-5" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium text-highlighted">{{ file.name }}</p>
          <p class="text-xs text-muted">{{ formatSize(file.size) }}</p>
        </div>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="sm"
          aria-label="Faylni olib tashlash"
          :disabled="bankStore.uploading"
          @click="removeFile"
        />
      </div>
    </template>

    <template #footer="{ close }">
      <UButton
        label="Bekor qilish"
        color="neutral"
        variant="outline"
        :disabled="bankStore.uploading"
        @click="close"
      />
      <UButton
        label="Yuklash"
        icon="i-lucide-upload"
        :disabled="!file"
        :loading="bankStore.uploading"
        @click="submit"
      />
    </template>
  </UModal>
</template>