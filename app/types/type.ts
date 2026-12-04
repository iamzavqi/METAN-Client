export type Company = {
  _id: string;
  companyName: string;
  activated: boolean;
  phone: string;
  createdAt: string;
};

export type User = {
  _id: string;
  fName: string;
  lName: string;
  phone: string;
  role: string;
  userName: string;
  online: boolean;
  lastSeen: string;
  activated: boolean;
  companyId: string;
};

export interface CategoryForm {
  categoryName: string;
  status: number;
  type: number;
  categoryId: string;
}
export interface SubCategoryForm {
  name: string;
  comment: string;
}

export interface Category {
  _id: string;
  categoryName: string;
  subCategories: SubCategory[];
  status: number;
  type: number;
  inOrOut: number;
  userId: User;
  createdAt: string;
}
export interface SubCategory {
  _id: string;
  name: string;
  comment: string;
  userId: User;
  createdAt: string;
}
