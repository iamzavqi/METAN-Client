import { defineStore } from "pinia";
import axios from "axios";

import { useUrlStore } from "./url";
import type {
  Category,
  SubCategory,
  CategoryForm,
  SubCategoryForm,
} from "~/types/type";

export const useCategoryStore = defineStore("category", {
  state: () => ({
    categories: [] as Category[],
    subCategories: [] as SubCategory[],
  }),

  actions: {
    /* 									CATEGORY														*/
    async createCategory(data: CategoryForm) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(`${url}/categories/category`, data, {
          headers: {
            Authorization: `Bearer ${token.value}`,
          },
        });

        if (res.status === 200) {
          this.categories = [res.data, ...this.categories];
          toast.add({
            title: "OK",
            description: "kategoriya yaratildi",
          });
        }
      } catch (error: any) {
        const errorMessage = error.response.data?.message || "Xatolik yuz berdi"
				toast.add({
					title: "Tekshiring",
					description: errorMessage,
					color: "error",
          icon: "clarity:error-solid"
				});
      }
    },
    async getAllCategories() {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/categories/category`, {
          headers: {
            Authorization: `Bearer ${token.value}`,
          },
        });
        this.categories = res.data;
      } catch (error: any) {
        const errorMessage = error.response.data?.message || "Xatolik yuz berdi"
				toast.add({
					title: "Tekshiring",
					description: errorMessage,
					color: "error",
          icon: "clarity:error-solid"
				});
      }
    },

    /* 									SUBCATEGORY													*/
    async createSubCategory(
      data: SubCategoryForm,
      category_id: string,
    ) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.post(
          `${url}/categories/subcategory/${category_id}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token.value}`,
            },
          },
        );

        if (res.status === 200) {
          this.subCategories = [res.data, ...this.subCategories];
          toast.add({
            title: "OK",
            description: "kategoriya yaratildi",
          });
        }
      } catch (error: any) {
        const errorMessage = error.response.data?.message || "Xatolik yuz berdi"
				toast.add({
					title: "Tekshiring",
					description: errorMessage,
					color: "error",
          icon: "clarity:error-solid"
				});
      }
    },
    async getAllSubCategories(category_id:string) {
      const url = useUrlStore().url;
      const token = useCookie("financeToken");
      const toast = useToast();
      try {
        const res = await axios.get(`${url}/categories/subcategory/${category_id}`, {
          headers: {
            Authorization: `Bearer ${token.value}`,
          },
        });
        this.subCategories = res.data
      } catch (error: any) {
        const errorMessage = error.response.data?.message || "Xatolik yuz berdi"
				toast.add({
					title: "Tekshiring",
					description: errorMessage,
					color: "error",
          icon: "clarity:error-solid"
				});
      }
    },
  },
});