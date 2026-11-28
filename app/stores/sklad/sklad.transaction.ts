import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { SkladTransaction, SkladTransactionPayload } from "~/types/store/sklad.type";

export const useSkladTransactionStore = defineStore("skladTransaction", {
  state: () => ({
    transactions: [] as SkladTransaction[],
  }),

  actions: {
    // ---------- API ----------
    async createTransaction(data: SkladTransactionPayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/sklad/transaction/create`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.transactions = [res.data, ...this.transactions];

        toast.add({
          title: "Saqlandi",
          description: "Harakat qo'shildi",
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

    async reverseTransaction(id: string, reason: string) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(
          `${url}/sklad/transaction/${id}/reverse`,
          { reason },
          { headers: { Authorization: `Bearer ${token.value}` } },
        );

        // Asl harakatni "bekor qilingan" deb belgilaymiz va storno yozuvini tepaga qo'shamiz
        this.transactions = [
          res.data,
          ...this.transactions.map((t) => (t._id === id ? { ...t, reversedBy: res.data._id } : t)),
        ];

        toast.add({
          title: "Bekor qilindi",
          description: "Harakat storno qilindi",
          icon: "ix:success-filled",
        });
        return true;
      } catch (error: any) {
        toast.add({
          title: "Bekor qilib bo'lmadi",
          description: error.response?.data?.message || "Xatolik yuz berdi",
          color: "error",
          icon: "clarity:error-solid",
        });
        return false;
      }
    },

    async getTransactions(params: { type?: string; skladHouseId?: string } = {}) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sklad/transaction/get-transactions`, {
          params,
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.transactions = res.data;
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