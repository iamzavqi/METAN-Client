import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { SkladProduct, SkladProductPayload } from "~/types/store/sklad.type";

export const useSkladProductStore = defineStore("skladProduct", {
  state: () => ({
    products: [] as SkladProduct[],
  }),

  actions: {
    // ---------- API ----------
    async createProduct(data: SkladProductPayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/sklad/product/create`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });

        // Ro'yxat nom bo'yicha tartiblangan, yangisini ham o'z joyiga qo'yamiz
        this.products = [...this.products, res.data].sort((a, b) =>
          a.name.localeCompare(b.name),
        );

        toast.add({
          title: "Saqlandi",
          description: "Mahsulot qo'shildi",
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

    async getProducts() {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sklad/product/get-products`, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.products = res.data;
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