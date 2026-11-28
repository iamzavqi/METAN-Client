import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { SkladHolding } from "~/types/store/sklad.type";

export const useSkladHoldingStore = defineStore("skladHolding", {
  state: () => ({
    holdings: [] as SkladHolding[],
  }),

  actions: {
    // employeeId berilsa, faqat shu xodimniki
    async getHoldings(employeeId?: string) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sklad/holding/get-holdings`, {
          params: { employeeId },
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.holdings = res.data;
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