type UserShort = { _id: string; fName: string; lName: string };

export type TransactionDirection = "in" | "out";
export type CashFlow = "operating" | "investing" | "financing";

export type Transaction = {
  _id: string;
  companyId: string;
  date: string;
  direction: TransactionDirection;
  cashFlow: CashFlow;
  amount: number;
  commission: number;
  walletId: { _id: string; walletName: string } | null;
  categoryId: { _id: string; categoryName: string } | null;
  subCategoryId: { _id: string; name: string } | null;
  firmId: { _id: string; firmName: string; inn?: string } | null;
  skladTransactionId: string | null;
  comment: string;
  userId: UserShort | null;
  createdAt: string;
};

export type TransactionPayload = {
  date: string; // "2026-12-04T00:00:00.000Z"
  direction: TransactionDirection;
  cashFlow: CashFlow;
  amount: number;
  commission?: number; // faqat chiqimda
  walletId: string;
  categoryId: string;
  subCategoryId?: string;
  firmId?: string;
  comment?: string;
};