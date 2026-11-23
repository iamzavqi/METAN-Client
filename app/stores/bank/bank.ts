import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { BankTransaction } from "~/types/store/bank.type";

export const useBankStore = defineStore("bank", {
  state: () => ({
    uploading: false,
		transactions: [] as BankTransaction[]
  }),

  actions: {
    async uploadStatement(file: File) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();

      const formData = new FormData();
      formData.append("file", file);

      this.uploading = true;
      try {
        const res = await axios.post(`${url}/bank/upload`, formData, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        toast.add({
          title: "Vipiska yuklandi",
          description: res.data?.message || file.name,
          icon: "ix:success-filled",
        });
        return true;
      } catch (error: any) {
        toast.add({
          title: "Yuklab bo'lmadi",
          description: error.response?.data?.message || "Xatolik yuz berdi",
          color: "error",
          icon: "clarity:error-solid",
        });
        return false;
      } finally {
        this.uploading = false;
      }
    },

		async getTransactions() {
			const url = useUrlStore().url;
			const token = useCookie("financeToken");
			const toast = useToast();
			try {
				const res = await axios.get(`${url}/bank/transactions`, {
					headers: { Authorization: `Bearer ${token.value}` },
				});
				this.transactions = res.data
			} catch (error: any) {
				toast.add({
					title: "Yuklab bo'lmadi",
					description: error.response?.data?.message || "Xatolik yuz berdi",
					color: "error",
					icon: "clarity:error-solid",
				});
				return false;
			}
		}
  },
});