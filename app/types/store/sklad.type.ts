/* Category */
export type SkladCategory = {
  _id: string;
  name: string;
  description: string;
  userId: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
};
export type SkladCategoryPayload = {
  name: string;
  description?: string;
};
export type SkladUnit = "dona" | "litr" | "kg" | "kub" | "metr";
export type SkladProductType = "material" | "inventory";

/* Product */
export type SkladProduct = {
  _id: string;
  name: string;
  skladCategoryId: { _id: string; name: string } | null; // populate qilingan
  unit: SkladUnit;
  type: SkladProductType;
  userId: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
};
export type SkladProductPayload = {
  name: string;
  skladCategoryId: string;
  unit: SkladUnit;
  type: SkladProductType;
};

/* House */
type UserShort = {
  _id: string;
  fName: string;
  lName: string;
  phone?: string;
  role?: string;
};
export type SkladHouse = {
  _id: string;
  name: string;
  comment: string;
  responsibleUserId: UserShort | null; // populate qilingan
  totalSum: number; // server qoldiqlardan hisoblaydi (so'm)
  userId: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
};
export type SkladHousePayload = {
  name: string;
  comment?: string;
};
export type SkladStock = {
  _id: string;
  productId: {
    _id: string;
    name: string;
    unit: SkladUnit;
    type: SkladProductType;
  } | null;
  skladHouseId: string;
  amount: number;
  totalSum: number;
  avgPrice: number; // server hisoblaydi
};
export type SkladResponsiblePayload = {
  responsibleUserId: string;
  comment?: string;
};

/* Transaction */
export type SkladTransactionType =
  | "in"
  | "out"
  | "issue"
  | "return"
  | "writeoff"
  | "reversal";
export type SkladCreateType = Exclude<SkladTransactionType, "reversal">;

export type SkladTransaction = {
  _id: string;
  type: SkladTransactionType;
  date: string;
  amount: number;
  price: number;
  totalSum: number;

  skladProductId: {
    _id: string;
    name: string;
    unit: SkladUnit;
    type: SkladProductType;
  } | null;
  skladHouseId: { _id: string; name: string } | null;
  firmId: { _id: string; firmName: string; inn?: string } | null;
  paidSum: number;
  categoryId: { _id: string; categoryName: string } | null;
  subCategoryId: { _id: string; name: string } | null;
  employeeId: UserShort | null;

  reversalOf: string | null;
  reversedType: SkladCreateType | null;
  reversedBy: string | null;
  reason: string;

  comment: string;
  userId: UserShort | null;
  createdAt: string;
};

export type SkladTransactionPayload = {
  type: SkladCreateType;
  date: string; // "2026-11-28T00:00:00.000Z"
  skladProductId: string;
  skladHouseId: string;
  amount: number;
  price?: number; // kirimda
  firmId?: string; // kirimda
  categoryId?: string; // chiqim va hisobdan chiqarishda
  subCategoryId?: string;
  employeeId?: string; // chiqim (ixtiyoriy), berish, qaytarish, hisobdan chiqarish (ixtiyoriy)
  comment?: string;
};

/* Holding */
export type SkladHolding = {
  _id: string;
  employeeId: UserShort | null; // populate qilingan
  productId: { _id: string; name: string; unit: SkladUnit } | null;
  amount: number;
  totalSum: number; // tannarx qiymati (so'm)
  avgPrice: number; // server hisoblaydi
  companyId: string;
};
