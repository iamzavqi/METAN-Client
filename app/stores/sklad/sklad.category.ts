import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { SkladCategory, SkladCategoryPayload } from "~/types/store/sklad.type";

export const useSkladCategoryStore = defineStore("skladCategory", {
  state: () => ({
    categories: [] as SkladCategory[],
  }),

  actions: {
    // ---------- API ----------
    async createCategory(data: SkladCategoryPayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/sklad/category/create`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });

        // Ro'yxat nom bo'yicha tartiblangan, yangisini ham o'z joyiga qo'yamiz
        this.categories = [...this.categories, res.data].sort((a, b) =>
          a.name.localeCompare(b.name),
        );

        toast.add({
          title: "Saqlandi",
          description: "Kategoriya qo'shildi",
          icon: "ix:success-filled",
        });
        return true;
      } catch (error: any) {
        toast.add({
          title: "Tekshiring",
          description: error.response?.data?.message || "Xatolik yuz berdi",
          color: "error",
          icon: "clarity:error-solid",
        });
        return false;
      }
    },

    async getCategories() {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sklad/category/get-categories`, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.categories = res.data;
        return true;
      } catch (error: any) {
        toast.add({
          title: "Yuklab bo'lmadi",
          description: error.response?.data?.message || "Xatolik yuz berdi",
          color: "error",
          icon: "clarity:error-solid",
        });
        return false;
      }
    },
  },
});