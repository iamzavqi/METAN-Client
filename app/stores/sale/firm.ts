import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { Firm, FirmPayload } from "~/types/store/sale.type";

export const useFirmStore = defineStore("sirm", {
  state: () => ({
    firms: [] as Firm[],
  }),

  actions: {
    // functions
    addFirm(data: Firm) {
      this.firms = [data, ...this.firms];
    },

    // API
    async createFirm(data: FirmPayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/sale/create/firm`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });

        toast.add({
          title: "Saqlandi",
          description: "Sotuv hisoboti moliyachiga yuborildi",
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

    async getFirms() {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sale/get-firms`, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.firms = res.data;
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
