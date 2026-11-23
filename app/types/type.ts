export type Company = {
  companyName: string;
  activated: boolean;
  phone: string;
}

export type User = {
  _id: string;
  fName: string;
  lName: string;
  phone: string;
  role: string;
  lastSeen: Date,
  activated: boolean;
  companyId: string;
}

export interface CategoryForm {
  categoryName: string;
  status: number;
  type: number;
  categoryID: string;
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


