import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type {
  SkladHouse,
  SkladHousePayload,
  SkladStock,
  SkladResponsiblePayload,
} from "~/types/store/sklad.type";

export const useSkladHouseStore = defineStore("skladHouse", {
  state: () => ({
    houses: [] as SkladHouse[],
    // Ichki sahifada ochilgan ombor
    house: null as SkladHouse | null,
    stocks: [] as SkladStock[],
  }),

  actions: {
    // ---------- API ----------
    async createHouse(data: SkladHousePayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/sklad/house/create`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });

        // Yangi omborda hali qoldiq yo'q
        const house = { ...res.data, responsibleUserId: null, totalSum: 0 };
        this.houses = [...this.houses, house].sort((a, b) => a.name.localeCompare(b.name));

        toast.add({
          title: "Saqlandi",
          description: "Ombor qo'shildi",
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

    async getHouses() {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sklad/house/get-houses`, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.houses = res.data;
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

    async getHouse(id: string) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/sklad/house/${id}`, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.house = res.data.house;
        this.stocks = res.data.stocks;
        return true;
      } catch (error: any) {
        this.house = null;
        this.stocks = [];
        toast.add({
          title: "Yuklab bo'lmadi",
          description: error.response?.data?.message || "Xatolik yuz berdi",
          color: "error",
          icon: "clarity:error-solid",
        });
        return false;
      }
    },

    async setResponsible(id: string, data: SkladResponsiblePayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.put(`${url}/sklad/house/${id}/responsible`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });

        // Ochilgan ombor va ro'yxatdagi omborni yangilaymiz
        if (this.house?._id === id) {
          this.house = { ...this.house, responsibleUserId: res.data.responsibleUserId };
        }
        this.houses = this.houses.map((h) =>
          h._id === id ? { ...h, responsibleUserId: res.data.responsibleUserId } : h,
        );

        toast.add({
          title: "Saqlandi",
          description: "Mas'ul tayinlandi",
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
  },
});