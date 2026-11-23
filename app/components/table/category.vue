<script setup lang="ts">
import { onMounted } from "vue";
import { formatDate } from "~/utils/format";
import { useCategoryStore } from "~/stores/category";

const categoryStore = useCategoryStore();

// Tizimli ranglarga o'tkazilgan Tip dizayni
type BadgeColor = "info" | "warning" | "neutral" | "success" | "error";
const getTypeConfig = (type: number): { label: string; color: BadgeColor } => {
  switch (type) {
    case 0:
      return { label: "ADM", color: "error" };
    case 1:
      return { label: "NACH", color: "warning" };
    default:
      return { label: "----", color: "neutral" };
  }
};

onMounted(() => {
  categoryStore.getAllCategories();
});
</script>

<template>
  <div class="space-y-4">
    <!-- Asosiy Jadval Qutisi -->
    <div
      v-if="
        Array.isArray(categoryStore.categories) &&
        categoryStore.categories.length > 0
      "
      class="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-white/60 dark:border-slate-800/50 shadow-sm rounded-2xl overflow-hidden"
    >
      <!-- Header Qismi -->
      <div
        class="px-6 py-5 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 flex justify-center items-center bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700"
          >
            <UIcon
              name="qlementine-icons:ungroup-16"
              class="text-blue-500 dark:text-blue-400 text-lg "
            />
          </div>
          <div>
            <h2
              class="text-[15px] font-bold text-slate-900 dark:text-white leading-tight"
            >
              Kategoriyalar
            </h2>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              Barcha kirim va chiqim toifalari ro'yxati
            </p>
          </div>
        </div>

        <!-- Rang info ga o'zgartirildi -->
        <UBadge
          variant="subtle"
          color="info"
          class="px-3 py-1 rounded-lg font-medium"
        >
          {{ categoryStore.categories.length }} ta toifa
        </UBadge>
      </div>

      <!-- Table Qismi -->
      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse whitespace-nowrap">
          <!-- Table Header -->
          <thead
            class="bg-slate-50/50 dark:bg-slate-800/30 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/60 dark:border-slate-800/60"
          >
            <tr>
              <th class="px-6 py-4">Kategoriya Nomi</th>
              <th class="px-6 py-4">Turi (Tip)</th>
              <th class="px-6 py-4">Tuzilishi (Status)</th>
              <th class="px-6 py-4">Moliyaviy Oqim</th>
              <th class="px-6 py-4 text-right">Sana</th>
            </tr>
          </thead>

          <!-- Table Body -->
          <tbody
            class="divide-y divide-slate-100/60 dark:divide-slate-800/60 text-[14px]"
          >
            <tr
              v-for="category in categoryStore.categories"
              :key="category._id"
              class="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors duration-200"
            >
              <!-- Kategoriya nomi -->
              <td class="px-6 py-4">
                <div class="flex items-center gap-2.5">
                  <UIcon
                    name="heroicons:hashtag"
                    class="w-4 h-4 text-slate-400"
                  />
                  <span
                    class="font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {{ category.categoryName }}
                  </span>
                </div>
              </td>

              <!-- Tip (ADM/NACH) - getTypeConfig orqali 'info' yoki 'warning' qaytadi -->
              <td class="px-6 py-4">
                <UBadge
                  :color="getTypeConfig(category.type).color"
                  variant="subtle"
                  class="px-2.5 py-1 rounded-md font-bold tracking-widest text-[11px]"
                >
                  {{ getTypeConfig(category.type).label }}
                </UBadge>
              </td>

              <!-- Status (Oddiy / Murakkab) -->
              <td class="px-6 py-4">
                <!-- Oddiy: neutral -->
                <UBadge
                  v-if="category.status === 0"
                  color="neutral"
                  variant="subtle"
                  class="px-2.5 py-1 rounded-md font-medium text-[12px]"
                >
                  Oddiy
                </UBadge>

                <!-- Murakkab: success -->
                <NuxtLink
                  v-else-if="category.status === 1"
                  :to="`/category/${category.categoryName}/${category._id}`"
                  class="inline-block"
                >
                  <UBadge
                    color="success"
                    variant="soft"
                    class="px-2.5 py-1 rounded-md font-medium text-[12px] cursor-pointer flex items-center gap-1.5"
                  >
                    Murakkab
                    <UIcon
                      name="heroicons:arrow-right-20-solid"
                      class="w-3.5 h-3.5"
                    />
                  </UBadge>
                </NuxtLink>
              </td>

              <!-- Holati (Kirim / Chiqim) -->
              <td class="px-6 py-4">
                <div
                  v-if="category.inOrOut === 0"
                  class="flex items-center gap-1.5 text-green-500 font-semibold text-[13px]"
                >
                  <UIcon name="heroicons:arrow-trending-up" class="w-4 h-4" />
                  Kirim
                </div>
                <div
                  v-else-if="category.inOrOut === 1"
                  class="flex items-center gap-1.5 text-red-500 font-semibold text-[13px]"
                >
                  <UIcon name="heroicons:arrow-trending-down" class="w-4 h-4" />
                  Chiqim
                </div>
              </td>

              <!-- Sana -->
              <td class="px-6 py-4 text-right">
                <div
                  class="flex items-center justify-end gap-1.5 text-slate-500 dark:text-slate-400 text-[13px] font-medium"
                >
                  <UIcon name="heroicons:calendar" class="w-4 h-4" />
                  {{ formatDate(category.createdAt) }}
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
      <div
        class="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 ring-8 ring-slate-50 dark:ring-slate-800/50"
      >
        <UIcon
          name="heroicons:square-3-stack-3d"
          class="text-3xl text-slate-400 dark:text-slate-500"
        />
      </div>
      <h3 class="text-lg font-bold text-slate-900 dark:text-white">
        Kategoriyalar mavjud emas
      </h3>
      <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
        Hozircha tizimga hech qanday toifa qo'shilmagan. Yangi kategoriya
        yaratganingizdan so'ng, u shu yerda paydo bo'ladi.
      </p>
    </div>
  </div>
</template>