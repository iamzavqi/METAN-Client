<script lang="ts" setup>
import { formatDate } from "~/utils/format";
import { roleMeta, roleLabel, roleColor } from "~/utils/roles";
import { useAuthStore } from "~/stores/auth";

const authStore = useAuthStore();
const { onlineUsers } = useSocket();

const loading = ref(true);
onMounted(async () => {
  try {
    await authStore.allUsers();
  } catch {
    // xato toast'ini store o'zi ko'rsatadi
  } finally {
    loading.value = false;
  }
});

// ---------- Onlayn holat (socket'dan) ----------
const onlineSet = computed(() => new Set(onlineUsers.value));
const isOnline = (id: string) => onlineSet.value.has(String(id));

const lastSeenLabel = (lastSeen?: string | null) => {
  if (!lastSeen) return "Hali kirmagan";
  const diff = Math.floor((Date.now() - new Date(lastSeen).getTime()) / 1000);
  if (diff < 60) return "Hozirgina";
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} kun oldin`;
  return formatDate(lastSeen);
};

const formatPhone = (p?: string) =>
  p?.replace(/^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2 $3 $4") || "";

// ---------- Filtrlar ----------
const search = ref("");
const roleFilter = ref("all");
const statusFilter = ref("all");

const roleOptions = [
  { label: "Barcha rollar", value: "all" },
  ...Object.entries(roleMeta).map(([value, m]) => ({ label: m.label, value })),
];

const statusOptions = [
  { label: "Hammasi", value: "all" },
  { label: "Onlayn", value: "online" },
  { label: "Faol", value: "active" },
  { label: "Bloklangan", value: "blocked" },
];

const filteredUsers = computed(() => {
  const q = search.value.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");

  return authStore.users
    .filter((u: any) => {
      if (q) {
        const nameMatch =
          `${u.fName} ${u.lName}`.toLowerCase().includes(q) ||
          u.userName?.toLowerCase().includes(q);
        const phoneMatch = digits && u.phone?.replace(/\D/g, "").includes(digits);
        if (!nameMatch && !phoneMatch) return false;
      }
      if (roleFilter.value !== "all" && u.role !== roleFilter.value) return false;
      if (statusFilter.value === "online" && !isOnline(u._id)) return false;
      if (statusFilter.value === "active" && u.activated === false) return false;
      if (statusFilter.value === "blocked" && u.activated !== false) return false;
      return true;
    })
    // Onlayn xodimlar tepada
    .sort((a: any, b: any) => Number(isOnline(b._id)) - Number(isOnline(a._id)));
});

const onlineCount = computed(() => authStore.users.filter((u: any) => isOnline(u._id)).length);
</script>

<template>
  <div class="space-y-4">
    <!-- Filtrlar -->
    <div class="flex flex-wrap items-center gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Ism, login yoki telefon"
        class="w-full sm:w-72"
      />
      <USelect v-model="roleFilter" :items="roleOptions" class="w-full sm:w-44" />
      <USelect v-model="statusFilter" :items="statusOptions" class="w-full sm:w-40" />
      <p v-if="!loading" class="ml-auto flex items-center gap-3 text-sm text-muted">
        <span class="flex items-center gap-1.5">
          <span class="size-2 rounded-full bg-success" />
          {{ onlineCount }} onlayn
        </span>
        <span>{{ authStore.users.length }} ta xodim</span>
      </p>
    </div>

    <!-- Yuklanmoqda -->
    <div v-if="loading" class="space-y-3">
      <USkeleton v-for="i in 5" :key="i" class="h-16 w-full rounded-xl" />
    </div>

    <!-- Bo'sh holat -->
    <div
      v-else-if="!filteredUsers.length"
      class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16 text-center"
    >
      <div class="flex size-12 items-center justify-center rounded-xl bg-elevated">
        <UIcon
          :name="authStore.users.length ? 'i-lucide-search-x' : 'i-lucide-users'"
          class="size-6 text-dimmed"
        />
      </div>
      <p class="mt-4 font-medium text-highlighted">
        {{ authStore.users.length ? "Hech narsa topilmadi" : "Hali xodim yo'q" }}
      </p>
    </div>

    <!-- Jadval -->
    <div v-else class="overflow-x-auto rounded-2xl border border-default bg-default shadow-xs">
      <table class="w-full text-sm">
        <thead>
          <tr
            class="border-b border-default bg-elevated/40 text-left text-xs font-medium uppercase tracking-wide text-muted"
          >
            <th class="px-4 py-3">Xodim</th>
            <th class="px-4 py-3">Rol</th>
            <th class="px-4 py-3">Telefon</th>
            <th class="px-4 py-3">Faollik</th>
            <th class="px-4 py-3">Holati</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-default">
          <tr
            v-for="u in filteredUsers"
            :key="u._id"
            class="transition-colors hover:bg-elevated/40"
            :class="{ 'opacity-60': u.activated === false }"
          >
            <!-- Xodim -->
            <td class="px-4 py-3.5">
              <div class="flex items-center gap-3">
                <div class="relative shrink-0">
                  <div
                    class="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold uppercase text-primary"
                  >
                    {{ u.fName?.[0] }}{{ u.lName?.[0] }}
                  </div>
                  <!-- Onlayn nuqtasi -->
                  <span
                    v-if="isOnline(u._id)"
                    class="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-success ring-2 ring-bg"
                  />
                </div>
                <div class="min-w-0">
                  <p class="truncate font-medium capitalize text-highlighted">
                    {{ u.fName }} {{ u.lName }}
                    <span v-if="u._id === authStore.user?._id" class="ml-1 text-xs font-normal text-muted">
                      (siz)
                    </span>
                  </p>
                  <p class="truncate font-mono text-xs text-muted">@{{ u.userName }}</p>
                </div>
              </div>
            </td>

            <!-- Rol -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <UBadge :label="roleLabel(u.role)" :color="roleColor(u.role)" variant="subtle" />
            </td>

            <!-- Telefon -->
            <td class="whitespace-nowrap px-4 py-3.5 tabular-nums">
              <a v-if="u.phone" :href="`tel:${u.phone}`" class="hover:text-primary">
                {{ formatPhone(u.phone) }}
              </a>
              <span v-else class="text-dimmed">—</span>
            </td>

            <!-- Faollik: onlayn yoki oxirgi marta -->
            <td class="whitespace-nowrap px-4 py-3.5">
              <span v-if="isOnline(u._id)" class="flex items-center gap-1.5 text-sm text-success">
                <span class="size-2 animate-pulse rounded-full bg-success" />
                Onlayn
              </span>
              <span v-else class="text-xs text-muted">{{ lastSeenLabel(u.lastSeen) }}</span>
            </td>

            <!-- Holati -->
            <td class="px-4 py-3.5">
              <UBadge
                :label="u.activated === false ? 'Bloklangan' : 'Faol'"
                :color="u.activated === false ? 'error' : 'success'"
                variant="subtle"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>