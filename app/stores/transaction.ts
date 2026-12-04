import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "./url";

import type { Transaction, TransactionPayload } from "~/types/store/transaction.type";

export const useTransactionStore = defineStore("transaction", {
  state: () => ({
    transactions: [] as Transaction[],
  }),

  actions: {
    // ---------- functions ----------

    // Socket yoki yaratishdan kelgan tranzaksiyani qo'shadi (takrorlanmasin)
    addTransaction(data: Transaction) {
      if (this.transactions.some((t) => t._id === data._id)) return;
      this.transactions = [data, ...this.transactions].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      );
    },

    // ---------- API ----------
    async createTransaction(data: TransactionPayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/transaction/create`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        

        toast.add({
          title: "Saqlandi",
          description: data.direction === "in" ? "Kirim qo'shildi" : "Chiqim qo'shildi",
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

    async getTransactions() {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/transaction/get-transactions`, {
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