import { defineStore } from "pinia";
import axios from "axios";
import { useUrlStore } from "../url";

import type { Task, TaskPayload } from "~/types/store/task.type";

export const useTaskStore = defineStore("task", {
  state: () => ({
    tasks: [] as Task[],
  }),

  actions: {
    // ---------- functions ----------

    // Socket yoki API'dan kelgan vazifani ro'yxatga qo'shadi yoki yangilaydi
    upsertTask(task: Task) {
      const i = this.tasks.findIndex((t) => t._id === task._id);
      if (i === -1) this.tasks = [task, ...this.tasks];
      else this.tasks[i] = task;
    },

    // ---------- API ----------
    async createTask(data: TaskPayload) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/task/create`, data, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.upsertTask(res.data);
        toast.add({
          title: "Saqlandi",
          description: "Vazifa yuborildi",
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

    async getTasks(status?: string) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/task/get-tasks`, {
          params: { status },
          headers: { Authorization: `Bearer ${token.value}` },
        });
        this.tasks = res.data;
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

    // action: "done" | "approve" | "reject"
    async updateTask(
      id: string,
      action: "done" | "approve" | "reject",
      comment = "",
    ) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();

      const messages = {
        done: "Bajarildi deb belgilandi",
        approve: "Vazifa tasdiqlandi",
        reject: "Vazifa qayta ishlashga yuborildi",
      };

      try {
        const res = await axios.put(
          `${url}/task/${id}/${action}`,
          { comment },
          { headers: { Authorization: `Bearer ${token.value}` } },
        );
        this.upsertTask(res.data);
        toast.add({
          title: "Saqlandi",
          description: messages[action],
          icon: "ix:success-filled",
        });
        return true;
      } catch (error: any) {
        toast.add({
          title: "Saqlab bo'lmadi",
          description: error.response?.data?.message || "Xatolik yuz berdi",
          color: "error",
          icon: "clarity:error-solid",
        });
        return false;
      }
    },
  },
});
