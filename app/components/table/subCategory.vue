<script setup lang="ts">
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import { formatDate } from "~/utils/format";
import { useCategoryStore } from "~/stores/category";

const route = useRoute();
const categoryStore = useCategoryStore();

const category_id = route.params._id as string;

onMounted(async () => {
  await categoryStore.getAllSubCategories(category_id);
});
</script>

<template>
  <div class="space-y-4">
    <!-- Asosiy Jadval Qutisi (Glassmorphism) -->
    <div
      v-if="Array.isArray(categoryStore.subCategories) && categoryStore.subCategories.length > 0"
      class="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-white/60 dark:border-slate-800/50 shadow-sm rounded-2xl overflow-hidden"
    >
      <!-- Header Qismi -->
      <div class="px-6 py-5 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 flex justify-center items-center bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
            <UIcon name="heroicons:folder-open" class="text-indigo-500 dark:text-indigo-400 text-lg" />
          </div>
          <div>
            <h2 class="text-[15px] font-bold text-slate-900 dark:text-white leading-tight">
              Quyi bo'limlar (Subkategoriyalar)
            </h2>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              Tanlangan kategoriyaga tegishli barcha ichki bo'limlar
            </p>
          </div>
        </div>

        <UBadge variant="subtle" color="info" class="px-3 py-1 rounded-lg font-medium">
          {{ categoryStore.subCategories.length }} ta bo'lim
        </UBadge>
      </div>

      <!-- Table Qismi -->
      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse whitespace-nowrap">
          <!-- Table Header -->
          <thead class="bg-slate-50/50 dark:bg-slate-800/30 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/60 dark:border-slate-800/60">
            <tr>
              <th class="px-6 py-4">Bo'lim Nomi</th>
              <th class="px-6 py-4">Izoh</th>
              <th class="px-6 py-4 text-right">Sana</th>
            </tr>
          </thead>

          <!-- Table Body -->
          <tbody class="divide-y divide-slate-100/60 dark:divide-slate-800/60 text-[14px]">
            <tr
              v-for="subcategory in categoryStore.subCategories"
              :key="subcategory._id"
              class="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors duration-200"
            >
              <!-- Nomi -->
              <td class="px-6 py-4">
                <div class="flex items-center gap-2.5">
                  <UIcon name="heroicons:tag" class="w-4 h-4 text-slate-400" />
                  <span class="font-semibold text-slate-900 dark:text-slate-100">
                    {{ subcategory.name }}
                  </span>
                </div>
              </td>

              <!-- Izoh (Popover) -->
              <td class="px-6 py-4">
                <UPopover mode="hover">
                  <!-- Izoh bor yoki yo'qligiga qarab Badge rangi va yozuvi o'zgaradi -->
                  <UBadge
                    class="cursor-pointer flex items-center gap-1.5 w-max px-2.5 py-1 rounded-md"
                    :color="subcategory.comment ? 'info' : 'neutral'"
                    variant="soft"
                  >
                    <UIcon 
                      :name="subcategory.comment ? 'heroicons:chat-bubble-left-ellipsis' : 'heroicons:chat-bubble-oval-left'" 
                      class="w-3.5 h-3.5" 
                    />
                    {{ subcategory.comment ? "O'qish" : "Yo'q" }}
                  </UBadge>

                  <!-- Popover Content -->
                  <template #content>
                    <div class="p-4 max-w-62.5 min-w-45 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
                      <span 
                        v-if="subcategory.comment" 
                        class="text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-pre-wrap"
                      >
                        {{ subcategory.comment }}
                      </span>
                      <div v-else class="flex flex-col items-center justify-center gap-2 text-slate-400">
                        <UIcon name="heroicons:archive-box-x-mark" class="w-6 h-6" />
                        <span class="text-sm italic">Izoh yozilmagan...</span>
                      </div>
                    </div>
                  </template>
                </UPopover>
              </td>

              <!-- Sana -->
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5 text-slate-500 dark:text-slate-400 text-[13px] font-medium">
                  <UIcon name="heroicons:calendar" class="w-4 h-4" />
                  {{ formatDate(subcategory.createdAt) }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Bo'sh Holat (Empty State) -->
    <div
      v-else
      class="flex flex-col items-center justify-center py-24 px-6 text-center bg-white/50 dark:bg-slate-900/40 backdrop-blur-xl border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl"
    >
      <div class="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 ring-8 ring-slate-50 dark:ring-slate-800/50">
        <UIcon name="heroicons:folder-minus" class="text-3xl text-slate-400 dark:text-slate-500" />
      </div>
      <h3 class="text-lg font-bold text-slate-900 dark:text-white">
        Ma'lumot mavjud emas
      </h3>
      <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
        Ushbu kategoriyaga hali hech qanday ichki bo'lim (subkategoriya) kiritilmagan.
      </p>
    </div>
  </div>
</template>